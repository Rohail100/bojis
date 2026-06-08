import { getBannerSettings } from "@/lib/settings";
import FacebookIcon from "@/components/ui/icons/facebook";
import InstagramIcon from "@/components/ui/icons/instagram";
import WhatsAppIcon from "@/components/ui/icons/whatsapp";

export default async function Footer() {
  const banner = await getBannerSettings();

  return (
    <footer className="backdrop-blur border-t border-gray-200/50 dark:border-gray-700/50 mt-auto">
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="grid gap-8 sm:grid-cols-3">
          <div>
            <h3 className="font-semibold mb-3 text-gray-900 dark:text-white">Our Location</h3>
            <p className="text-gray-600 dark:text-gray-400 text-sm">
              Working from
              <br />
              Karachi, Pakistan
            </p>
          </div>
          <div>
            <h3 className="font-semibold mb-3 text-gray-900 dark:text-white">Social Media</h3>
            <div className="flex flex-col gap-2">
              {banner?.socialFacebook && (
                <a
                  href={banner.socialFacebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-gray-600 dark:text-gray-400 text-sm hover:text-teal-600 dark:hover:text-teal-400 transition"
                  aria-label="Facebook"
                >
                  <span className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-200 dark:bg-gray-700 shrink-0">
                    <FacebookIcon />
                  </span>
                  <span>Facebook</span>
                </a>
              )}
              {banner?.socialInstagram && (
                <a
                  href={banner.socialInstagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-gray-600 dark:text-gray-400 text-sm hover:text-teal-600 dark:hover:text-teal-400 transition"
                  aria-label="Instagram"
                >
                  <span className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-200 dark:bg-gray-700 shrink-0">
                    <InstagramIcon />
                  </span>
                  <span>Instagram</span>
                </a>
              )}
            </div>
          </div>
          <div>
            <h3 className="font-semibold mb-3 text-gray-900 dark:text-white">Contact</h3>
            <div className="flex flex-col gap-2">
              {banner?.socialWhatsapp && (
                <a
                  href={`https://wa.me/${banner.socialWhatsapp.replace(/[^0-9]/g, "")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-gray-600 dark:text-gray-400 text-sm hover:text-teal-600 dark:hover:text-teal-400 transition"
                  aria-label="WhatsApp"
                >
                  <span className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-200 dark:bg-gray-700 shrink-0">
                    <WhatsAppIcon />
                  </span>
                  <span>{banner.socialWhatsapp}</span>
                </a>
              )}
              {banner?.socialWhatsappUk && (
                <a
                  href={`https://wa.me/${banner.socialWhatsappUk.replace(/[^0-9]/g, "")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-gray-600 dark:text-gray-400 text-sm hover:text-teal-600 dark:hover:text-teal-400 transition"
                  aria-label="WhatsApp UK"
                >
                  <span className="relative w-10 h-10 flex items-center justify-center rounded-full bg-gray-200 dark:bg-gray-700 shrink-0">
                    <WhatsAppIcon />
                    <span className="absolute bottom-0.5 right-0 text-[9.5px] font-semibold bg-teal-500 text-white px-1 rounded-sm leading-none">UK</span>
                  </span>
                  <span>{banner.socialWhatsappUk}</span>
                </a>
              )}
            </div>
          </div>
        </div>
        <div className="border-t border-gray-200/50 dark:border-gray-700/50 mt-8 pt-8 text-center text-sm text-gray-500 dark:text-gray-500">
          &copy; {new Date().getFullYear()} bojis. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
