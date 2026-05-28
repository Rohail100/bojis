import { getCloudflareContext } from "@opennextjs/cloudflare";

function getBucket(): R2Bucket | null {
  try {
    const ctx = getCloudflareContext({ async: false });
    return ctx.env.BOJIS_BUCKET;
  } catch {
    return null;
  }
}

const ASSET_URL = process.env.NEXT_PUBLIC_ASSET_URL || "/api/images";

export function getImageUrl(key: string | null | undefined): string {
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
