// Shared between server (src/lib/s3-upload.ts, which validates incoming
// uploads) and client (src/lib/image-client.ts, which re-encodes a file
// before it's sent) — deliberately has no "server-only" guard.

export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png"];
export const ALLOWED_VIDEO_TYPES = ["video/mp4", "video/quicktime"];
export const MAX_IMAGE_BYTES = 8 * 1024 * 1024; // 8MB
export const MAX_VIDEO_BYTES = 1024 * 1024 * 1024; // 1GB sanity cap

export function mediaTypeForContentType(contentType: string): "IMAGE" | "VIDEO" | null {
  if (ALLOWED_IMAGE_TYPES.includes(contentType)) return "IMAGE";
  if (ALLOWED_VIDEO_TYPES.includes(contentType)) return "VIDEO";
  return null;
}

export function maxBytesForContentType(contentType: string): number {
  return ALLOWED_VIDEO_TYPES.includes(contentType) ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
}
