"use server";

import crypto from "crypto";
import { eq, and } from "drizzle-orm";
import { categories } from "@/db/schema";
import { getDb } from "@/db/index";
import { withAdmin } from "@/lib/admin";
import { revalidatePath } from "next/cache";
import { deleteFromR2 } from "@/lib/r2";

function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export async function createCategory(formData: FormData) {
  await withAdmin();

  const name = formData.get("name") as string;
  let slug = (formData.get("slug") as string) || generateSlug(name);
  const priority = parseInt(formData.get("priority") as string) || 0;
  const imageKey = (formData.get("imageKey") as string) || undefined;

  const db = getDb();

  const conflict = await db
    .select({ id: categories.id })
    .from(categories)
    .where(eq(categories.slug, slug))
    .get();
  if (conflict) slug += "-" + crypto.randomUUID().slice(0, 8);

  const now = new Date().toISOString();
  await db
    .insert(categories)
    .values({
      name,
      slug,
      priority,
      active: 1,
      imageKey,
      createdAt: now,
      updatedAt: now,
    })
    .run();

  revalidatePath("/");
  revalidatePath("/categories");
  revalidatePath("/admin/categories");
}

export async function updateCategory(id: number, formData: FormData) {
  await withAdmin();

  const name = formData.get("name") as string;
  const priority = parseInt(formData.get("priority") as string) || 0;
  const imageKey = formData.get("imageKey") as string;

  const db = getDb();

  const existing = await db
    .select()
    .from(categories)
    .where(eq(categories.id, id))
    .get();
  if (existing?.imageKey && existing.imageKey !== imageKey) {
    await deleteFromR2(existing.imageKey);
  }

  await db
    .update(categories)
    .set({ name, priority, imageKey: imageKey || undefined, updatedAt: new Date().toISOString() })
    .where(eq(categories.id, id))
    .run();

  revalidatePath("/");
  revalidatePath("/categories");
  revalidatePath("/admin/categories");
}

export async function deleteCategory(id: number) {
  await withAdmin();

  const db = getDb();
  await db.delete(categories).where(eq(categories.id, id)).run();

  revalidatePath("/");
  revalidatePath("/categories");
  revalidatePath("/admin/categories");
}

export async function toggleCategory(id: number) {
  await withAdmin();

  const db = getDb();
  const existing = await db
    .select()
    .from(categories)
    .where(eq(categories.id, id))
    .get();
  if (existing) {
    await db
      .update(categories)
      .set({ active: existing.active ? 0 : 1, updatedAt: new Date().toISOString() })
      .where(eq(categories.id, id))
      .run();
  }

  revalidatePath("/");
  revalidatePath("/categories");
  revalidatePath("/admin/categories");
}
