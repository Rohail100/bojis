"use server";

import { withAdmin } from "@/lib/admin";
import { uploadToR2 } from "@/lib/r2";

export async function uploadImage(
  formData: FormData
): Promise<{ key: string }> {
  await withAdmin();

  const file = formData.get("file") as File;
  if (!file || !(file instanceof File)) {
    throw new Error("No file provided");
  }

  const prefix = (formData.get("prefix") as string) || "products";
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "webp";
  const key = `${prefix}/${crypto.randomUUID()}.${ext}`;

  return uploadToR2(file, key, file.type);
}
