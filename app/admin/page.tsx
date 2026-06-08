import { withAdmin } from "@/lib/admin";
import Link from "next/link";
import ThemeToggle from "@/components/theme-toggle";
import HomeIcon from "@/components/ui/icons/home";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  await withAdmin();

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-200 via-sky-100 to-rose-100 dark:from-gray-950 dark:via-teal-950 dark:to-gray-950">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Admin Dashboard</h1>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-teal-100 dark:hover:bg-teal-900 hover:text-teal-600 dark:hover:text-teal-400 transition"
              aria-label="Home"
            >
              <HomeIcon />
            </Link>
            <ThemeToggle />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Link
            href="/admin/products"
            className="bg-white/70 dark:bg-gray-800/70 backdrop-blur rounded-2xl shadow p-6 hover:shadow-lg transition"
          >
            <h2 className="text-xl font-semibold mb-2 text-gray-900 dark:text-white">Products</h2>
            <p className="text-gray-600 dark:text-gray-400">Manage your product catalog</p>
          </Link>
          <Link
            href="/admin/categories"
            className="bg-white/70 dark:bg-gray-800/70 backdrop-blur rounded-2xl shadow p-6 hover:shadow-lg transition"
          >
            <h2 className="text-xl font-semibold mb-2 text-gray-900 dark:text-white">Categories</h2>
            <p className="text-gray-600 dark:text-gray-400">Manage product categories</p>
          </Link>
          <Link
            href="/admin/settings"
            className="bg-white/70 dark:bg-gray-800/70 backdrop-blur rounded-2xl shadow p-6 hover:shadow-lg transition"
          >
            <h2 className="text-xl font-semibold mb-2 text-gray-900 dark:text-white">Settings</h2>
            <p className="text-gray-600 dark:text-gray-400">Configure site settings and banner</p>
          </Link>
        </div>
      </div>
    </div>
  );
}
