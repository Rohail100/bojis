import { eq } from "drizzle-orm";
import { getBannerSettings } from "@/lib/settings";
import { categories } from "@/db/schema";
import { getDbAsync } from "@/db/index";
import Link from "next/link";
import CategoryCard from "@/components/category-card";
import HeroBanner from "@/components/hero-banner";

export const revalidate = 3600;

export default async function Home() {
  const db = await getDbAsync();

  const banner = await getBannerSettings();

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
        socialWhatsappUk={banner?.socialWhatsappUk}
      />

      {cats.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 py-16">
          <h2 className="text-2xl font-bold text-center mb-8 text-gray-900 dark:text-white">
            Shop by Category
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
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
