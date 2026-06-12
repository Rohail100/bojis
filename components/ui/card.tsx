import Link from "next/link";
import ProductImage from "@/components/ui/product-image";

interface ProductCardProps {
  id: number;
  title: string;
  slug: string;
  price: number;
  category: string;
  brand?: string;
  imageKey?: string | null;
}

export default function ProductCard({
  id,
  title,
  slug,
  price,
  category,
  brand,
  imageKey,
}: ProductCardProps) {
  return (
    <Link
      href={`/products/${slug}`}
      className="group bg-white/70 dark:bg-gray-800/70 backdrop-blur rounded-2xl shadow overflow-hidden hover:shadow-lg transition"
    >
      <ProductImage imageKey={imageKey} alt={title} />
      <div className="p-4">
        {category && (
          <span className="text-xs text-teal-600 dark:text-teal-400 font-medium">
            {category}{brand ? ` > ${brand.toLowerCase()}` : ""}
          </span>
        )}
        <h3 className="font-semibold mt-1 text-gray-900 dark:text-white group-hover:text-teal-600 dark:group-hover:text-teal-400 transition">
          {title}
        </h3>
        <p className="text-lg font-bold mt-2 text-gray-900 dark:text-white">PKR {price.toFixed(2)}</p>
      </div>
    </Link>
  );
}
