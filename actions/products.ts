"use server";

import crypto from "crypto";
import { eq, ne, and } from "drizzle-orm";
import { products } from "@/db/schema";
import { getDb } from "@/db/index";
import { withAdmin } from "@/lib/admin";
import { revalidatePath } from "next/cache";
import { deleteFromR2 } from "@/lib/r2";

function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export async function createProduct(formData: FormData) {
  await withAdmin();

  const title = formData.get("title") as string;
  const description = formData.get("description") as string;
  const price = parseFloat(formData.get("price") as string);
  const category = formData.get("category") as string;
  let slug = (formData.get("slug") as string) || generateSlug(title);
  const imageKeys = JSON.parse(formData.get("imageKeys") as string || "[]") as string[];

  const db = getDb();

  const conflict = await db
    .select({ id: products.id })
    .from(products)
    .where(eq(products.slug, slug))
    .get();
  if (conflict) slug += "-" + crypto.randomUUID().slice(0, 8);

  const now = new Date().toISOString();
  await db
    .insert(products)
    .values({
      title,
      slug,
      description,
      price,
      category,
      imageKeys: JSON.stringify(imageKeys),
      active: 1,
      createdAt: now,
      updatedAt: now,
    })
    .run();

  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/categories");
}

export async function updateProduct(id: number, formData: FormData) {
  await withAdmin();

  const title = formData.get("title") as string;
  const description = formData.get("description") as string;
  const price = parseFloat(formData.get("price") as string);
  const category = formData.get("category") as string;
  let slug = formData.get("slug") as string;
  const imageKeys = JSON.parse(formData.get("imageKeys") as string || "[]") as string[];

  const db = getDb();

  const conflict = await db
    .select({ id: products.id })
    .from(products)
    .where(and(eq(products.slug, slug), ne(products.id, id)))
    .get();
  if (conflict) slug += "-" + crypto.randomUUID().slice(0, 8);

  const existing = await db
    .select()
    .from(products)
    .where(eq(products.id, id))
    .get();
  if (existing) {
    const oldKeys: string[] = JSON.parse(existing.imageKeys || "[]");
    const removed = oldKeys.filter((k) => !imageKeys.includes(k));
    for (const key of removed) {
      await deleteFromR2(key);
    }
  }

  await db
    .update(products)
    .set({ title, description, price, category, slug, imageKeys: JSON.stringify(imageKeys), updatedAt: new Date().toISOString() })
    .where(eq(products.id, id))
    .run();

  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath(`/products/${slug}`);
  revalidatePath("/categories");
}

export async function deleteProduct(id: number) {
  await withAdmin();

  const db = getDb();
  const existing = await db
    .select()
    .from(products)
    .where(eq(products.id, id))
    .get();
  if (existing) {
    const keys: string[] = JSON.parse(existing.imageKeys || "[]");
    for (const key of keys) {
      await deleteFromR2(key);
    }
  }
  await db.delete(products).where(eq(products.id, id)).run();

  revalidatePath("/");
  revalidatePath("/products");
}

export async function toggleProduct(id: number) {
  await withAdmin();

  const db = getDb();
  const existing = await db
    .select()
    .from(products)
    .where(eq(products.id, id))
    .get();
  if (existing) {
    await db
      .update(products)
      .set({ active: existing.active ? 0 : 1, updatedAt: new Date().toISOString() })
      .where(eq(products.id, id))
      .run();
  }

  revalidatePath("/");
  revalidatePath("/products");
}
