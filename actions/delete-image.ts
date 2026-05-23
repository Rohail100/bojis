"use server";

import { withAdmin } from "@/lib/admin";
import { deleteFromR2 } from "@/lib/r2";

export async function deleteImage(key: string) {
  await withAdmin();
  await deleteFromR2(key);
}
