"use server";

import { connectDB } from "@/lib/mongodb";
import { Product } from "@/models/Product";
import { withAdmin } from "@/lib/admin";
import { revalidatePath } from "next/cache";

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
  const slug = (formData.get("slug") as string) || generateSlug(title);

  await connectDB();

  await Product.create({
    title,
    slug,
    description,
    price,
    category,
  });

  revalidatePath("/");
  revalidatePath("/products");
}

export async function updateProduct(id: string, formData: FormData) {
  await withAdmin();

  const title = formData.get("title") as string;
  const description = formData.get("description") as string;
  const price = parseFloat(formData.get("price") as string);
  const category = formData.get("category") as string;
  const slug = formData.get("slug") as string;

  await connectDB();
  await Product.findByIdAndUpdate(id, {
    title,
    description,
    price,
    category,
    slug,
  });

  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath(`/products/${slug}`);
}

export async function deleteProduct(id: string) {
  await withAdmin();

  await connectDB();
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
