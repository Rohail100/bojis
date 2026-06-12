import { eq, desc } from "drizzle-orm";
import { products, categories, productVariants } from "@/db/schema";
import { getDb } from "@/db/index";
import { withAdmin } from "@/lib/admin";
import ProductList from "@/components/admin/product-list";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function AdminProducts() {
  await withAdmin();

  const db = getDb();

  const items = await db
    .select()
    .from(products)
    .orderBy(desc(products.createdAt))
    .all();

  const cats = await db
    .select()
    .from(categories)
    .where(eq(categories.active, 1))
    .orderBy(categories.priority, categories.name)
    .all();

  const allVariants = await db.select().from(productVariants).all();
  const itemsWithVariants = items.map((p) => ({
    ...p,
    variants: allVariants.filter((v) => v.productId === p.id),
  }));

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
            <h1 className="text-3xl font-bold mt-2 text-gray-900 dark:text-white">Products</h1>
          </div>
        </div>

        <ProductList
          products={itemsWithVariants}
          categories={cats}
        />
      </div>
    </div>
  );
}
