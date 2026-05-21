import { getCloudflareContext } from "@opennextjs/cloudflare";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

const BUCKET_BINDING = "BOJIS_BUCKET";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ key: string[] }> }
) {
  const { key } = await params;
  const r2Key = key.join("/");

  let bucket: R2Bucket | null = null;
  try {
    const ctx = getCloudflareContext({ async: false });
    bucket = (ctx.env as Record<string, unknown>)[BUCKET_BINDING] as R2Bucket | undefined ?? null;
  } catch {
    // Not running in Cloudflare Workers context
  }

  if (!bucket) {
    return new Response("Image service unavailable", { status: 503 });
  }

  const object = await bucket.get(decodeURIComponent(r2Key));
  if (!object) notFound();

  const headers = new Headers();
  headers.set("etag", object.httpEtag);
  headers.set("cache-control", "public, max-age=31536000, immutable");

  return new Response(object.body, { headers });
}
