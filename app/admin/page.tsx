import { withAdmin } from "@/lib/admin";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  await withAdmin();

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 to-blue-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Admin Dashboard</h1>

        <div className="grid gap-4 sm:grid-cols-2">
          <Link
            href="/admin/products"
            className="bg-white rounded-2xl shadow p-6 hover:shadow-lg transition"
          >
            <h2 className="text-xl font-semibold mb-2">Products</h2>
            <p className="text-gray-500">Manage your product catalog</p>
          </Link>
        </div>
      </div>
    </div>
  );
}
