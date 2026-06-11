import { eq, and, desc } from "drizzle-orm";
import { products } from "@/db/schema";
import { getDb } from "@/db/index";
import ProductCard from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const db = getDb();

  const { category } = await searchParams;

  const conditions = [eq(products.active, 1)];
  if (category) conditions.push(eq(products.category, category));

  const items = await db
    .select()
    .from(products)
    .where(and(...conditions))
    .orderBy(desc(products.createdAt))
    .all();

  return (
    <div className="max-w-6xl mx-auto px-4 py-12 w-full">
      <h1 className="text-3xl font-bold mb-2 text-gray-900 dark:text-white">
        {category ? category : "All Products"}
      </h1>
      <p className="text-gray-600 dark:text-gray-400 mb-8">
        {items.length} {items.length === 1 ? "product" : "products"}
      </p>

      {items.length === 0 ? (
        <p className="text-gray-500 dark:text-gray-500 text-center py-16">
          No products found
        </p>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((p) => (
            <ProductCard
              key={p.id}
              id={p.id}
              title={p.title}
              slug={p.slug}
              price={p.price}
              category={p.category}
              imageKey={(() => { try { const k: string[] = JSON.parse(p.imageKeys || "[]"); return k[0]; } catch { return undefined; } })()}
            />
          ))}
        </div>
      )}
    </div>
  );
}
