import { connectDB } from "@/lib/mongodb";
import { Category } from "@/models/Category";
import CategoryCard from "@/components/category-card";

export const revalidate = 3600;

export default async function CategoriesPage() {
  await connectDB();

  const categories = await Category.find({ active: true })
    .sort({ priority: 1, name: 1 })
    .lean();

  return (
    <div className="max-w-6xl mx-auto px-4 py-12 w-full">
      <h1 className="text-3xl font-bold mb-8 text-gray-900 dark:text-white">
        Categories
      </h1>

      {categories.length === 0 ? (
        <p className="text-gray-500 dark:text-gray-500 text-center py-16">
          No categories yet
        </p>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((cat: any) => (
            <CategoryCard
              key={cat._id.toString()}
              name={cat.name}
              slug={cat.slug}
              imageKey={cat.imageKey}
            />
          ))}
        </div>
      )}
    </div>
  );
}
