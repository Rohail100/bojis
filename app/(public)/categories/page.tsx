import { eq } from "drizzle-orm";
import { categories } from "@/db/schema";
import { getDbAsync } from "@/db/index";
import CategoryCard from "@/components/category-card";

export const revalidate = 3600;

export default async function CategoriesPage() {
  const db = await getDbAsync();

  const cats = await db
    .select()
    .from(categories)
    .where(eq(categories.active, 1))
    .orderBy(categories.priority, categories.name)
    .all();

  return (
    <div className="max-w-6xl mx-auto px-4 py-12 w-full">
      <h1 className="text-3xl font-bold mb-8 text-gray-900 dark:text-white">
        Categories
      </h1>

      {cats.length === 0 ? (
        <p className="text-gray-500 dark:text-gray-500 text-center py-16">
          No categories yet
        </p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
          {cats.map((cat) => (
            <CategoryCard
              key={cat.id}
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
