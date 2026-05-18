import { connectDB } from "@/lib/mongodb";
import { Product } from "@/models/Product";
import Link from "next/link";
import ImagePlaceholder from "@/components/ui/image-placeholder";

export const dynamic = "force-dynamic";

export default async function Home() {
  await connectDB();

  const products = await Product.find({ active: true })
    .sort({ createdAt: -1 })
    .lean();

  const categories = await Product.distinct("category", { active: true });
  const featured = products.slice(0, 3);

  return (
    <>
      <section className="max-w-6xl mx-auto px-4 pt-16 pb-20">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h1 className="text-5xl font-bold leading-tight">
              Welcome to
              <br />
              <span className="text-teal-600">bojis-hub</span>
            </h1>
            <p className="mt-6 text-lg text-gray-600 max-w-md">
              Discover quality products at affordable prices. From electronics
              to accessories, we have what you need.
            </p>
            <div className="mt-8 flex gap-4">
              <Link
                href="/products"
                className="bg-teal-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-teal-700 transition"
              >
                Shop All
              </Link>
            </div>
          </div>
          <div className="flex justify-center">
            <div className="w-80 h-80 bg-white/60 rounded-3xl shadow-xl flex items-center justify-center">
              <ImagePlaceholder className="w-48 h-48" />
            </div>
          </div>
        </div>
      </section>

      {categories.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 pb-20">
          <h2 className="text-2xl font-bold text-center mb-8">
            Shop by Category
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((cat: string) => (
              <CategoryCard key={cat} category={cat} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}

async function CategoryCard({ category }: { category: string }) {
  const product = await Product.findOne({ category, active: true })
    .sort({ createdAt: -1 })
    .lean();

  const count = await Product.countDocuments({ category, active: true });

  return (
    <Link
      href={`/products?category=${encodeURIComponent(category)}`}
      className="group bg-white rounded-2xl shadow overflow-hidden hover:shadow-lg transition"
    >
      <ImagePlaceholder className="w-full h-40" />
      <div className="p-4">
        <h3 className="font-semibold uppercase text-sm">{category}</h3>
        <p className="text-sm text-gray-500 mt-1">
          {count} {count === 1 ? "item" : "items"}
        </p>
      </div>
    </Link>
  );
}
