import { connectDB } from "@/lib/mongodb";
import { Product } from "@/models/Product";
import { notFound } from "next/navigation";
import Link from "next/link";
import ProductImage from "@/components/ui/product-image";

export const dynamic = "force-dynamic";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connectDB();

  const { slug } = await params;
  const product = await Product.findOne({ slug, active: true }).lean();

  if (!product) notFound();

  const p = product as any;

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
            imageKey={p.imageKey}
            alt={p.title}
            className="w-full h-80"
            priority
          />
        </div>

        <div className="flex flex-col justify-center">
          {p.category && (
            <span className="text-sm text-teal-600 dark:text-teal-400 font-medium">
              {p.category}
            </span>
          )}
          <h1 className="text-3xl font-bold mt-2 text-gray-900 dark:text-white">{p.title}</h1>
          <p className="text-2xl font-bold text-teal-600 dark:text-teal-400 mt-4">
            ${p.price.toFixed(2)}
          </p>
          {p.description && (
            <p className="mt-6 text-gray-700 dark:text-gray-300 leading-relaxed">
              {p.description}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
