import Link from "next/link";
import ProductImage from "@/components/ui/product-image";
import FacebookIcon from "@/components/ui/icons/facebook";
import InstagramIcon from "@/components/ui/icons/instagram";
import WhatsAppIcon from "@/components/ui/icons/whatsapp";

interface HeroBannerProps {
  headline?: string;
  subheadline?: string;
  ctaText?: string;
  ctaLink?: string;
  imageKey?: string | null;
  socialFacebook?: string | null;
  socialInstagram?: string | null;
  socialWhatsapp?: string | null;
  socialWhatsappUk?: string | null;
}

export default function HeroBanner({
  headline,
  subheadline,
  ctaText = "Shop Now",
  ctaLink = "/products",
  imageKey,
  socialFacebook,
  socialInstagram,
  socialWhatsapp,
  socialWhatsappUk,
}: HeroBannerProps) {
  const hasContent = headline || subheadline || imageKey;
  if (!hasContent) return null;

  const hasSocial = socialFacebook || socialInstagram || socialWhatsapp;

  return (
    <section className="bg-gradient-to-r from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900">
      <div className="max-w-6xl mx-auto px-4 py-12 md:py-16">
        <div className="grid md:grid-cols-2 gap-8 items-center">
          <div className="space-y-6">
            {headline && (
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white leading-tight">
                {headline}
              </h2>
            )}
            {subheadline && (
              <p className="text-lg text-gray-600 dark:text-gray-300">
                {subheadline}
              </p>
            )}
            <div className="flex flex-wrap gap-4">
              <Link
                href={ctaLink}
                className="bg-teal-600 dark:bg-teal-500 text-white px-8 py-3 rounded-lg font-medium hover:bg-teal-700 dark:hover:bg-teal-600 transition"
              >
                {ctaText}
              </Link>
            </div>
            {hasSocial && (
              <div className="flex gap-4 pt-2">
                {socialFacebook && (
                  <a
                    href={socialFacebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-teal-100 dark:hover:bg-teal-900 hover:text-teal-600 dark:hover:text-teal-400 transition"
                    aria-label="Facebook"
                  >
                    <FacebookIcon />
                  </a>
                )}
                {socialInstagram && (
                  <a
                    href={socialInstagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-teal-100 dark:hover:bg-teal-900 hover:text-teal-600 dark:hover:text-teal-400 transition"
                    aria-label="Instagram"
                  >
                    <InstagramIcon />
                  </a>
                )}
                {socialWhatsapp && (
                  <a
                    href={`https://wa.me/${socialWhatsapp.replace(/[^0-9]/g, "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-teal-100 dark:hover:bg-teal-900 hover:text-teal-600 dark:hover:text-teal-400 transition"
                    aria-label="WhatsApp"
                  >
                    <WhatsAppIcon />
                  </a>
                )}
                {socialWhatsappUk && (
                  <a
                    href={`https://wa.me/${socialWhatsappUk.replace(/[^0-9]/g, "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="relative w-10 h-10 flex items-center justify-center rounded-full bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-teal-100 dark:hover:bg-teal-900 hover:text-teal-600 dark:hover:text-teal-400 transition"
                    aria-label="WhatsApp UK"
                  >
                    <WhatsAppIcon />
                    <span className="absolute bottom-0.5 right-0 text-[9.5px] font-semibold bg-teal-500 text-white px-1 rounded-sm leading-none">UK</span>
                  </a>
                )}
              </div>
            )}
          </div>
          {imageKey && (
            <div className="flex justify-center">
              <div className="w-full aspect-[4/3] bg-white/60 dark:bg-gray-800/60 rounded-2xl shadow-xl overflow-hidden">
                <ProductImage
                  imageKey={imageKey}
                  alt="Banner"
                  className="w-full h-full"
                  priority
                  fill
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
