"use server";

import crypto from "crypto";
import { connectDB } from "@/lib/mongodb";
import { Product } from "@/models/Product";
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

  await connectDB();

  const conflict = await Product.findOne({ slug }).select("_id").lean();
  if (conflict) slug += "-" + crypto.randomUUID().slice(0, 8);

  await Product.create({
    title,
    slug,
    description,
    price,
    category,
    imageKey,
  });

  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/categories");
}

export async function updateProduct(id: string, formData: FormData) {
  await withAdmin();

  const title = formData.get("title") as string;
  const description = formData.get("description") as string;
  const price = parseFloat(formData.get("price") as string);
  const category = formData.get("category") as string;
  let slug = formData.get("slug") as string;
  const imageKey = formData.get("imageKey") as string;

  await connectDB();

  const conflict = await Product.findOne({ slug, _id: { $ne: id } }).select("_id").lean();
  if (conflict) slug += "-" + crypto.randomUUID().slice(0, 8);

  const existing = await Product.findById(id).lean() as any;
  if (existing?.imageKey && existing.imageKey !== imageKey) {
    await deleteFromR2(existing.imageKey);
  }

  const updateData: Record<string, unknown> = {
    title,
    description,
    price,
    category,
    slug,
    imageKey,
  };

  await Product.findByIdAndUpdate(id, updateData);

  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath(`/products/${slug}`);
  revalidatePath("/categories");
}

export async function setFeaturedProduct(id: string) {
  await withAdmin();

  await connectDB();

  await Product.updateMany({ featured: true }, { featured: false });
  await Product.findByIdAndUpdate(id, { featured: true });

  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/categories");
}

export async function deleteProduct(id: string) {
  await withAdmin();

  await connectDB();
  const product = await Product.findById(id).lean() as any;
  if (product?.imageKey) {
    await deleteFromR2(product.imageKey);
  }
  await Product.findByIdAndDelete(id);

  revalidatePath("/");
  revalidatePath("/products");
}

export async function toggleProduct(id: string) {
  await withAdmin();

  await connectDB();
  const product = await Product.findById(id);
  if (product) {
    product.active = !product.active;
    await product.save();
  }

  revalidatePath("/");
  revalidatePath("/products");
}
