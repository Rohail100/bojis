import { connectDB } from "@/lib/mongodb";
import { Category } from "@/models/Category";
import { withAdmin } from "@/lib/admin";
import CategoryList from "@/components/admin/category-list";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function AdminCategories() {
  await withAdmin();
  await connectDB();

  const categories = await Category.find()
    .sort({ priority: 1, name: 1 })
    .lean();

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-200 via-sky-100 to-rose-100 dark:from-gray-950 dark:via-teal-950 dark:to-gray-950">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <Link
              href="/admin"
              className="text-sm text-gray-600 dark:text-gray-400 hover:text-teal-600 dark:hover:text-teal-400"
            >
              &larr; Dashboard
            </Link>
            <h1 className="text-3xl font-bold mt-2 text-gray-900 dark:text-white">
              Categories
            </h1>
          </div>
        </div>

        <CategoryList
          categories={JSON.parse(JSON.stringify(categories))}
        />
      </div>
    </div>
  );
}
