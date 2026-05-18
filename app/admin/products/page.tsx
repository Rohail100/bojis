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
    <div className="min-h-screen bg-gradient-to-br from-teal-50 to-blue-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <Link
              href="/admin"
              className="text-sm text-gray-500 hover:text-teal-600"
            >
              &larr; Dashboard
            </Link>
            <h1 className="text-3xl font-bold mt-2">Products</h1>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow p-6 mb-8">
          <h2 className="text-lg font-semibold mb-4">Add Product</h2>
          <ProductForm />
        </div>

        <div className="space-y-3">
          <h2 className="text-lg font-semibold">Existing Products</h2>
          {products.length === 0 ? (
            <p className="text-gray-400 text-center py-8">No products yet</p>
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
    <div className="bg-white rounded-xl shadow p-4 flex items-center justify-between">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-lg bg-gray-100" />
        <div>
          <p className="font-medium">{product.title}</p>
          <p className="text-sm text-gray-500">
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
                ? "text-teal-600 hover:bg-teal-50"
                : "text-gray-400 hover:bg-gray-50"
            }`}
          >
            {product.active ? "Active" : "Inactive"}
          </button>
        </form>
        <form action={deleteProduct.bind(null, product._id.toString())}>
          <button
            type="submit"
            className="px-3 py-1 rounded-lg text-sm text-red-500 hover:bg-red-50 transition"
          >
            Delete
          </button>
        </form>
      </div>
    </div>
  );
}
