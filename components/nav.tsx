import Link from "next/link";
import ThemeToggle from "@/components/theme-toggle";

export default function Nav() {
  return (
    <nav className="backdrop-blur border-b border-gray-200/50 dark:border-gray-700/50">
      <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
        <Link href="/" className="text-xl font-bold text-gray-900 dark:text-white">
          bojis-hub
        </Link>
        <div className="flex items-center gap-4">
          <Link href="/products" className="text-gray-700 dark:text-gray-300 hover:text-teal-600 dark:hover:text-teal-400 transition">
            Products
          </Link>
          <Link href="/categories" className="text-gray-700 dark:text-gray-300 hover:text-teal-600 dark:hover:text-teal-400 transition">
            Categories
          </Link>
          <ThemeToggle />
        </div>
      </div>
    </nav>
  );
}
