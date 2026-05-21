import { connectDB } from "@/lib/mongodb";
import { Product } from "@/models/Product";
import ProductCard from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  await connectDB();

  const { category } = await searchParams;

  const filter: Record<string, unknown> = { active: true };
  if (category) filter.category = category;

  const products = await Product.find(filter).sort({ createdAt: -1 }).lean();

  return (
    <div className="max-w-6xl mx-auto px-4 py-12 w-full">
      <h1 className="text-3xl font-bold mb-2 text-gray-900 dark:text-white">
        {category ? category : "All Products"}
      </h1>
      <p className="text-gray-600 dark:text-gray-400 mb-8">
        {products.length} {products.length === 1 ? "product" : "products"}
      </p>

      {products.length === 0 ? (
        <p className="text-gray-500 dark:text-gray-500 text-center py-16">
          No products found
        </p>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((p: any) => (
            <ProductCard
              key={p._id.toString()}
              id={p._id.toString()}
              title={p.title}
              slug={p.slug}
              price={p.price}
              category={p.category}
              imageKey={p.imageKey}
            />
          ))}
        </div>
      )}
    </div>
  );
}
