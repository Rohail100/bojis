"use server";

import crypto from "crypto";
import { eq, ne, and } from "drizzle-orm";
import { products, productVariants } from "@/db/schema";
import { getDb } from "@/db/index";
import { withAdmin } from "@/lib/admin";
import { revalidatePath } from "next/cache";
import { deleteFromR2 } from "@/lib/r2";

function generateSlug(title: string, brand?: string): string {
  const parts = [brand, title].filter(Boolean);
  return parts
    .join("-")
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
  const brand = formData.get("brand") as string;
  let slug = (formData.get("slug") as string) || generateSlug(title, brand);
  const imageKeys = JSON.parse(formData.get("imageKeys") as string || "[]") as string[];
  const variants = JSON.parse(formData.get("variants") as string || "[]") as { name: string; price: number }[];

  const db = getDb();

  const conflict = await db
    .select({ id: products.id })
    .from(products)
    .where(eq(products.slug, slug))
    .get();
  if (conflict) slug += "-" + crypto.randomUUID().slice(0, 8);

  const now = new Date().toISOString();
  const result = await db
    .insert(products)
    .values({
      title,
      slug,
      description,
      price,
      category,
      brand,
      imageKeys,
      active: 1,
      createdAt: now,
      updatedAt: now,
    })
    .returning({ id: products.id })
    .get();

  if (result && variants.length > 0) {
    await db
      .insert(productVariants)
      .values(
        variants.map((v, i) => ({
          productId: result.id,
          name: v.name,
          price: v.price,
          sortOrder: i,
        }))
      )
      .run();
  }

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
  const brand = formData.get("brand") as string;
  let slug = formData.get("slug") as string;
  const imageKeys = JSON.parse(formData.get("imageKeys") as string || "[]") as string[];
  const variants = JSON.parse(formData.get("variants") as string || "[]") as { name: string; price: number }[];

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
    for (const key of existing.imageKeys.filter((k) => !imageKeys.includes(k))) {
      await deleteFromR2(key);
    }
  }

  await db
    .update(products)
    .set({ title, description, price, category, brand, slug, imageKeys, updatedAt: new Date().toISOString() })
    .where(eq(products.id, id))
    .run();

  await db.delete(productVariants).where(eq(productVariants.productId, id)).run();
  if (variants.length > 0) {
    await db
      .insert(productVariants)
      .values(
        variants.map((v, i) => ({
          productId: id,
          name: v.name,
          price: v.price,
          sortOrder: i,
        }))
      )
      .run();
  }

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
    for (const key of existing.imageKeys) {
      await deleteFromR2(key);
    }
  }
  await db.delete(productVariants).where(eq(productVariants.productId, id)).run();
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
