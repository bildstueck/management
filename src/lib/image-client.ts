import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_BYTES } from "@/lib/media-limits";

// Re-encodes an image file to JPEG via <canvas> before upload. Two problems
// this fixes at once:
// - iPhones often hand over HEIC photos. Our upload pipeline (and most
//   non-Apple browsers) can't display HEIC at all, so without this a client
//   uploading from their phone would just get a rejected/broken upload.
//   Safari (what an iPhone uses) CAN decode HEIC via createImageBitmap, so
//   re-encoding happens client-side right there — no server-side image
//   processing needed.
// - Modern phone photos routinely exceed our 8MB cap; re-encoding at a
//   lower JPEG quality usually brings a 12MP+ photo comfortably under it.
// Videos, and images that are already an accepted type and under the size
// limit, pass through untouched. If the browser can't decode the file at
// all (e.g. a HEIC photo opened in Chrome/Firefox, which can't decode HEIC
// client-side either), this quietly falls back to the original file and
// lets the normal upload error explain what went wrong.
export async function normalizeImageForUpload(file: File): Promise<File> {
  if (!file.type.startsWith("image/")) return file;
  if (ALLOWED_IMAGE_TYPES.includes(file.type) && file.size <= MAX_IMAGE_BYTES) return file;

  try {
    const bitmap = await createImageBitmap(file);
    const canvas = document.createElement("canvas");
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.drawImage(bitmap, 0, 0);
    bitmap.close();

    const baseName = file.name.replace(/\.[^.]+$/, "") || "upload";
    for (const quality of [0.85, 0.7, 0.5]) {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", quality),
      );
      if (blob && blob.size <= MAX_IMAGE_BYTES) {
        return new File([blob], `${baseName}.jpg`, { type: "image/jpeg" });
      }
    }
    return file;
  } catch {
    return file;
  }
}
