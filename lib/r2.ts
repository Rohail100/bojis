import { getCloudflareContext } from "@opennextjs/cloudflare";

const BUCKET_BINDING = "BOJIS_BUCKET";

function getBucket(): R2Bucket | null {
  try {
    const ctx = getCloudflareContext({ async: false });
    return (ctx.env as Record<string, unknown>)[BUCKET_BINDING] as R2Bucket | undefined ?? null;
  } catch {
    return null;
  }
}

const ASSET_URL = process.env.NEXT_PUBLIC_ASSET_URL || "/api/images";

export function getImageUrl(key: string | undefined): string {
  if (!key) return "";
  return `${ASSET_URL}/${key}`;
}

export async function uploadToR2(
  file: File,
  key: string,
  contentType?: string
): Promise<{ key: string }> {
  const bucket = getBucket();
  if (!bucket) {
    throw new Error("R2 bucket binding not available");
  }

  await bucket.put(key, file, {
    httpMetadata: { contentType: contentType ?? file.type },
  });

  return { key };
}

export async function deleteFromR2(key: string): Promise<void> {
  const bucket = getBucket();
  if (!bucket) return;

  await bucket.delete(key);
}
