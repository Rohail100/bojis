import { connectDB } from "@/lib/mongodb";
import { Category } from "@/models/Category";
import { withAdmin } from "@/lib/admin";
import {
  deleteCategory,
  toggleCategory,
} from "@/actions/categories";
import CategoryForm from "@/components/admin/category-form";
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

        <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur rounded-2xl shadow p-6 mb-8">
          <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
            Add Category
          </h2>
          <CategoryForm />
        </div>

        <div className="space-y-3">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Existing Categories
          </h2>
          {categories.length === 0 ? (
            <p className="text-gray-500 dark:text-gray-500 text-center py-8">
              No categories yet
            </p>
          ) : (
            categories.map((c: any) => (
              <div
                key={c._id.toString()}
                className="bg-white/70 dark:bg-gray-800/70 backdrop-blur rounded-xl shadow p-4 flex items-center justify-between"
              >
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {c.name}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    /{c.slug} &middot; Priority: {c.priority}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <form
                    action={toggleCategory.bind(null, c._id.toString())}
                  >
                    <button
                      type="submit"
                      className={`px-3 py-1 rounded-lg text-sm transition ${
                        c.active
                          ? "text-teal-600 dark:text-teal-400 hover:bg-teal-50 dark:hover:bg-teal-900/30"
                          : "text-gray-400 dark:text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-700"
                      }`}
                    >
                      {c.active ? "Active" : "Inactive"}
                    </button>
                  </form>
                  <form
                    action={deleteCategory.bind(null, c._id.toString())}
                  >
                    <button
                      type="submit"
                      className="px-3 py-1 rounded-lg text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 transition"
                    >
                      Delete
                    </button>
                  </form>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
