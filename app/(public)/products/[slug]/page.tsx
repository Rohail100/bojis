import { eq } from "drizzle-orm";
import { products, productVariants } from "@/db/schema";
import { getDbAsync } from "@/db/index";
import { notFound } from "next/navigation";
import Link from "next/link";
import ProductGallery from "@/components/product-gallery";
import VariantSelector from "@/components/variant-selector";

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

  const productImages: string[] = product.imageKeys;

  const variants = await db
    .select()
    .from(productVariants)
    .where(eq(productVariants.productId, product.id))
    .orderBy(productVariants.sortOrder)
    .all();

  return (
    <div className="max-w-6xl mx-auto px-4 py-12 w-full">
      <Link
        href="/products"
        className="text-sm text-gray-600 dark:text-gray-400 hover:text-teal-600 dark:hover:text-teal-400 mb-8 inline-block"
      >
        &larr; Back to products
      </Link>

      <div className="grid md:grid-cols-2 gap-12">
        <ProductGallery imageKeys={productImages} alt={product.title} />

        <div className="flex flex-col">
          {(product.category || product.brand) && (
            <span className="text-sm text-teal-600 dark:text-teal-400 font-medium">
              {[product.category, product.brand.toLowerCase()].filter(Boolean).join(" > ")}
            </span>
          )}
          <h1 className="text-3xl font-bold mt-2 text-gray-900 dark:text-white">{product.title}</h1>
          {variants.length > 0 ? (
            <div className="mt-2">
              <VariantSelector
                variants={variants.map((v) => ({ name: v.name, price: v.price }))}
                basePrice={product.price}
              />
            </div>
          ) : (
            <p className="text-2xl font-bold text-teal-600 dark:text-teal-400 mt-2">
              PKR {product.price.toFixed(0)}
            </p>
          )}
          {product.description && (
            <p className="mt-2 text-sm text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-line">
              {product.description}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
