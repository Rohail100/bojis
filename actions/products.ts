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
  const imageKey = (formData.get("imageKey") as string) || "";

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
      imageKey,
      featured: 0,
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
  const imageKey = formData.get("imageKey") as string;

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
  if (existing?.imageKey && existing.imageKey !== imageKey) {
    await deleteFromR2(existing.imageKey);
  }

  await db
    .update(products)
    .set({ title, description, price, category, slug, imageKey, updatedAt: new Date().toISOString() })
    .where(eq(products.id, id))
    .run();

  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath(`/products/${slug}`);
  revalidatePath("/categories");
}

export async function setFeaturedProduct(id: number) {
  await withAdmin();

  const db = getDb();
  const now = new Date().toISOString();

  await db
    .update(products)
    .set({ featured: 0, updatedAt: now })
    .where(eq(products.featured, 1))
    .run();

  await db
    .update(products)
    .set({ featured: 1, updatedAt: now })
    .where(eq(products.id, id))
    .run();

  revalidatePath("/");
  revalidatePath("/products");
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
  if (existing?.imageKey) {
    await deleteFromR2(existing.imageKey);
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
