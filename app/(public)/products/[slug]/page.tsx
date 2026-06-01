import { eq } from "drizzle-orm";
import { products } from "@/db/schema";
import { getDbAsync } from "@/db/index";
import { notFound } from "next/navigation";
import Link from "next/link";
import ProductImage from "@/components/ui/product-image";

export const revalidate = 3600;

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const db = await getDbAsync();

  const { slug } = await params;
  const product = await db
    .select()
    .from(products)
    .where(eq(products.slug, slug))
    .get();

  if (!product || !product.active) notFound();

  return (
    <div className="max-w-6xl mx-auto px-4 py-12 w-full">
      <Link
        href="/products"
        className="text-sm text-gray-600 dark:text-gray-400 hover:text-teal-600 dark:hover:text-teal-400 mb-8 inline-block"
      >
        &larr; Back to products
      </Link>

      <div className="grid md:grid-cols-2 gap-12">
        <div>
          <ProductImage
            imageKey={product.imageKey}
            alt={product.title}
            className="w-full h-80"
            priority
          />
        </div>

        <div className="flex flex-col justify-center">
          {product.category && (
            <span className="text-sm text-teal-600 dark:text-teal-400 font-medium">
              {product.category}
            </span>
          )}
          <h1 className="text-3xl font-bold mt-2 text-gray-900 dark:text-white">{product.title}</h1>
          <p className="text-2xl font-bold text-teal-600 dark:text-teal-400 mt-4">
            PKR {product.price.toFixed(2)}
          </p>
          {product.description && (
            <p className="mt-6 text-gray-700 dark:text-gray-300 leading-relaxed">
              {product.description}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
