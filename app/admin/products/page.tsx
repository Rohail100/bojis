import { connectDB } from "@/lib/mongodb";
import { Product } from "@/models/Product";
import { withAdmin } from "@/lib/admin";
import ProductForm from "@/components/admin/product-form";
import { deleteProduct, toggleProduct } from "@/actions/products";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function AdminProducts() {
  await withAdmin();
  await connectDB();

  const products = await Product.find().sort({ createdAt: -1 }).lean();

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-200 via-sky-100 to-rose-100 dark:from-gray-950 dark:via-teal-950 dark:to-gray-950">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <Link
              href="/admin"
              className="text-sm text-gray-600 dark:text-gray-400 hover:text-teal-600 dark:hover:text-teal-400"
            >
              &larr; Dashboard
            </Link>
            <h1 className="text-3xl font-bold mt-2 text-gray-900 dark:text-white">Products</h1>
          </div>
        </div>

        <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur rounded-2xl shadow p-6 mb-8">
          <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">Add Product</h2>
          <ProductForm />
        </div>

        <div className="space-y-3">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Existing Products</h2>
          {products.length === 0 ? (
            <p className="text-gray-500 dark:text-gray-500 text-center py-8">No products yet</p>
          ) : (
            products.map((p: any) => (
              <ProductRow key={p._id.toString()} product={p} />
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function ProductRow({ product }: { product: any }) {
  return (
    <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur rounded-xl shadow p-4 flex items-center justify-between">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-lg bg-gray-200 dark:bg-gray-700" />
        <div>
          <p className="font-medium text-gray-900 dark:text-white">{product.title}</p>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            ${product.price.toFixed(2)} &middot; {product.category || "No category"}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <form action={toggleProduct.bind(null, product._id.toString())}>
          <button
            type="submit"
            className={`px-3 py-1 rounded-lg text-sm transition ${
              product.active
                ? "text-teal-600 dark:text-teal-400 hover:bg-teal-50 dark:hover:bg-teal-900/30"
                : "text-gray-400 dark:text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-700"
            }`}
          >
            {product.active ? "Active" : "Inactive"}
          </button>
        </form>
        <form action={deleteProduct.bind(null, product._id.toString())}>
          <button
            type="submit"
            className="px-3 py-1 rounded-lg text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 transition"
          >
            Delete
          </button>
        </form>
      </div>
    </div>
  );
}
