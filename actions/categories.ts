"use server";

import { connectDB } from "@/lib/mongodb";
import { Category } from "@/models/Category";
import { withAdmin } from "@/lib/admin";
import { revalidatePath } from "next/cache";

function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export async function createCategory(formData: FormData) {
  await withAdmin();

  const name = formData.get("name") as string;
  const slug = (formData.get("slug") as string) || generateSlug(name);
  const priority = parseInt(formData.get("priority") as string) || 0;
  const imageKey = (formData.get("imageKey") as string) || undefined;

  await connectDB();

  await Category.create({ name, slug, priority, imageKey });

  revalidatePath("/");
  revalidatePath("/categories");
  revalidatePath("/admin/categories");
}

export async function updateCategory(id: string, formData: FormData) {
  await withAdmin();

  const name = formData.get("name") as string;
  const priority = parseInt(formData.get("priority") as string) || 0;
  const imageKey = (formData.get("imageKey") as string) || undefined;

  await connectDB();

  const update: Record<string, unknown> = { name, priority };
  if (imageKey) update.imageKey = imageKey;

  await Category.findByIdAndUpdate(id, update);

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
