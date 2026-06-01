import { eq, and } from "drizzle-orm";
import { products, categories, settings } from "@/db/schema";
import { getDbAsync } from "@/db/index";
import Link from "next/link";
import ImagePlaceholder from "@/components/ui/image-placeholder";
import ProductImage from "@/components/ui/product-image";
import CategoryCard from "@/components/category-card";
import HeroBanner from "@/components/hero-banner";

export const revalidate = 3600;

export default async function Home() {
  const db = await getDbAsync();

  const banner = await db.select().from(settings).where(eq(settings.id, 1)).get();

  const featured = await db
    .select()
    .from(products)
    .where(and(eq(products.featured, 1), eq(products.active, 1)))
    .get();

  const cats = await db
    .select()
    .from(categories)
    .where(eq(categories.active, 1))
    .orderBy(categories.priority, categories.name)
    .limit(3)
    .all();

  return (
    <>
      <HeroBanner
        headline={banner?.headline}
        subheadline={banner?.subheadline}
        ctaText={banner?.ctaText}
        ctaLink={banner?.ctaLink}
        imageKey={banner?.imageKey}
        socialFacebook={banner?.socialFacebook}
        socialInstagram={banner?.socialInstagram}
        socialWhatsapp={banner?.socialWhatsapp}
      />

      <section className="max-w-6xl mx-auto px-4 pt-16 pb-20">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h1 className="text-5xl font-bold leading-tight text-gray-900 dark:text-white">
              Welcome to
              <br />
              <span className="text-teal-600 dark:text-teal-400">bojis</span>
            </h1>
            <p className="mt-6 text-lg text-gray-700 dark:text-gray-300 max-w-md">
              Discover quality products at affordable prices. From electronics
              to accessories, we have what you need.
            </p>
            <div className="mt-8 flex gap-4">
              <Link
                href="/products"
                className="bg-teal-600 dark:bg-teal-500 text-white px-6 py-3 rounded-lg font-medium hover:bg-teal-700 dark:hover:bg-teal-600 transition"
              >
                Shop All
              </Link>
            </div>
          </div>
          <div className="flex justify-center">
            <div className="w-80 h-80 bg-white/60 dark:bg-gray-800/60 rounded-3xl shadow-xl overflow-hidden flex items-center justify-center">
              {featured?.imageKey ? (
                <div className="relative w-80 h-80">
                  <ProductImage
                    imageKey={featured.imageKey}
                    alt={featured.title}
                    className="w-80 h-80"
                    priority
                  />
                </div>
              ) : (
                <ImagePlaceholder className="w-48 h-48" />
              )}
            </div>
          </div>
        </div>
      </section>

      {cats.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 py-16">
          <h2 className="text-2xl font-bold text-center mb-8 text-gray-900 dark:text-white">
            Shop by Category
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {cats.map((cat) => (
              <CategoryCard key={cat.id} slug={cat.slug} name={cat.name} imageKey={cat.imageKey} />
            ))}
          </div>
          <div className="text-center mt-8">
            <Link
              href="/categories"
              className="inline-block text-teal-600 dark:text-teal-400 font-medium hover:underline"
            >
              All Categories &rarr;
            </Link>
          </div>
        </section>
      )}
    </>
  );
}
