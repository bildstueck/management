import "server-only";
import { randomUUID } from "crypto";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { s3Client, S3_BUCKET, publicMediaUrl } from "@/lib/s3";

// Conservative, format-level checks done at upload time. Exact per-platform
// limits (aspect ratio, duration, carousel counts, ...) are enforced when
// actually publishing (Phase 5) since they vary per endpoint/media type.
// Moved into media-limits.ts (no "server-only") so the client-side
// re-encoding step in image-client.ts can import the same constants.
export {
  ALLOWED_IMAGE_TYPES,
  ALLOWED_VIDEO_TYPES,
  MAX_IMAGE_BYTES,
  MAX_VIDEO_BYTES,
  mediaTypeForContentType,
  maxBytesForContentType,
} from "@/lib/media-limits";

function sanitizeFilename(filename: string): string {
  return filename.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-100);
}

export async function createPresignedUpload(
  workspaceId: string,
  filename: string,
  contentType: string,
) {
  const storageKey = `${workspaceId}/${randomUUID()}-${sanitizeFilename(filename)}`;
  const command = new PutObjectCommand({
    Bucket: S3_BUCKET,
    Key: storageKey,
    ContentType: contentType,
  });
  const uploadUrl = await getSignedUrl(s3Client, command, { expiresIn: 300 });
  return { uploadUrl, storageKey, publicUrl: publicMediaUrl(storageKey) };
}
