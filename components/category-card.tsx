import { connectDB } from "@/lib/mongodb";
import { Product } from "@/models/Product";
import Link from "next/link";
import ProductImage from "@/components/ui/product-image";

export default async function CategoryCard({
  slug,
  name,
  imageKey,
}: {
  slug: string;
  name: string;
  imageKey?: string;
}) {
  await connectDB();
  const count = await Product.countDocuments({ category: slug, active: true });

  return (
    <Link
      href={`/products?category=${slug}`}
      className="group bg-white/70 dark:bg-gray-800/70 backdrop-blur rounded-2xl shadow overflow-hidden hover:shadow-lg transition"
    >
      <ProductImage imageKey={imageKey} alt={name} className="w-full h-40" />
      <div className="p-4">
        <h3 className="font-semibold uppercase text-sm text-gray-900 dark:text-white">{name}</h3>
        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
          {count} {count === 1 ? "item" : "items"}
        </p>
      </div>
    </Link>
  );
}
