import Link from "next/link";

export default function Nav() {
  return (
    <nav className="bg-white/80 backdrop-blur border-b">
      <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
        <Link href="/" className="text-xl font-bold">
          bojis-hub
        </Link>
        <div className="flex items-center gap-6">
          <Link href="/products" className="text-gray-600 hover:text-teal-600 transition">
            Products
          </Link>
          <Link href="/admin" className="text-gray-600 hover:text-teal-600 transition">
            Admin
          </Link>
        </div>
      </div>
    </nav>
  );
}
