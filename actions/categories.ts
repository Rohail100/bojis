"use server";

import crypto from "crypto";
import { connectDB } from "@/lib/mongodb";
import { Category } from "@/models/Category";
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

  await connectDB();

  const conflict = await Category.findOne({ slug }).select("_id").lean();
  if (conflict) slug += "-" + crypto.randomUUID().slice(0, 8);

  await Category.create({ name, slug, priority, imageKey });

  revalidatePath("/");
  revalidatePath("/categories");
  revalidatePath("/admin/categories");
}

export async function updateCategory(id: string, formData: FormData) {
  await withAdmin();

  const name = formData.get("name") as string;
  const priority = parseInt(formData.get("priority") as string) || 0;
  const imageKey = formData.get("imageKey") as string;

  await connectDB();

  const existing = await Category.findById(id).lean() as any;
  if (existing?.imageKey && existing.imageKey !== imageKey) {
    await deleteFromR2(existing.imageKey);
  }

  await Category.findByIdAndUpdate(id, { name, priority, imageKey: imageKey || undefined });

  revalidatePath("/");
  revalidatePath("/categories");
  revalidatePath("/admin/categories");
}

export async function deleteCategory(id: string) {
  await withAdmin();

  await connectDB();
  await Category.findByIdAndDelete(id);

  revalidatePath("/");
  revalidatePath("/categories");
  revalidatePath("/admin/categories");
}

export async function toggleCategory(id: string) {
  await withAdmin();

  await connectDB();
  const category = await Category.findById(id);
  if (category) {
    category.active = !category.active;
    await category.save();
  }

  revalidatePath("/");
  revalidatePath("/categories");
  revalidatePath("/admin/categories");
}
