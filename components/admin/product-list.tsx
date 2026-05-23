"use client";

import { useState } from "react";
import ProductForm from "./product-form";
import { deleteProduct, toggleProduct, setFeaturedProduct } from "@/actions/products";
import Image from "next/image";
import { getImageUrl } from "@/lib/r2";

interface ProductData {
  _id: string;
  title: string;
  slug: string;
  description: string;
  price: number;
  category: string;
  imageKey?: string;
  active: boolean;
  featured: boolean;
  createdAt: string;
  updatedAt: string;
}

interface CategoryData {
  name: string;
  slug: string;
}

export default function ProductList({
  products,
  categories,
}: {
  products: ProductData[];
  categories: CategoryData[];
}) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  return (
    <>
      <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur rounded-2xl shadow mb-8 overflow-hidden">
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-black/5 dark:hover:bg-white/5 transition"
        >
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Add Product
          </h2>
          <svg
            className={`w-5 h-5 text-gray-500 transition-transform ${showAddForm ? "rotate-180" : ""}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>
        {showAddForm && (
          <div className="px-6 pb-6 border-t border-gray-200 dark:border-gray-700">
            <ProductForm
              categories={categories}
              onSuccess={() => setShowAddForm(false)}
            />
          </div>
        )}
      </div>

      <div className="space-y-3">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
          Existing Products
        </h2>
        {products.length === 0 ? (
          <p className="text-gray-500 dark:text-gray-500 text-center py-8">No products yet</p>
        ) : (
          products.map((p) =>
            editingId === p._id ? (
              <div
                key={p._id}
                className="bg-white/70 dark:bg-gray-800/70 backdrop-blur rounded-xl shadow p-4"
              >
                <ProductForm
                  categories={categories}
                  initialData={p}
                  onSuccess={() => setEditingId(null)}
                />
              </div>
            ) : (
              <div
                key={p._id}
                className="bg-white/70 dark:bg-gray-800/70 backdrop-blur rounded-xl shadow p-4 flex items-center justify-between"
              >
                <div className="flex items-center gap-4">
                  {p.imageKey ? (
                    <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-gray-200 dark:bg-gray-700">
                      <Image
                        src={getImageUrl(p.imageKey)}
                        alt={p.title}
                        fill
                        className="object-cover"
                        unoptimized
                      />
                    </div>
                  ) : (
                    <div className="w-12 h-12 rounded-lg bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                      <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </div>
                  )}
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">{p.title}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      ${p.price.toFixed(2)} &middot; {p.category || "No category"}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <form action={toggleProduct.bind(null, p._id)}>
                    <button
                      type="submit"
                      className={`px-3 py-1 rounded-lg text-sm transition ${
                        p.active
                          ? "text-teal-600 dark:text-teal-400 hover:bg-teal-50 dark:hover:bg-teal-900/30"
                          : "text-gray-400 dark:text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-700"
                      }`}
                    >
                      {p.active ? "Active" : "Inactive"}
                    </button>
                  </form>
                  <form action={setFeaturedProduct.bind(null, p._id)}>
                    <button
                      type="submit"
                      className={`px-3 py-1 rounded-lg text-sm transition ${
                        p.featured
                          ? "text-amber-500 bg-amber-50 dark:bg-amber-900/30 hover:bg-amber-100 dark:hover:bg-amber-900/50"
                          : "text-gray-500 dark:text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-700"
                      }`}
                    >
                      {p.featured ? "★ Featured" : "☆ Feature"}
                    </button>
                  </form>
                  <button
                    onClick={() => setEditingId(p._id)}
                    className="px-3 py-1 rounded-lg text-sm text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/30 transition"
                  >
                    Edit
                  </button>
                  <form action={deleteProduct.bind(null, p._id)}>
                    <button
                      type="submit"
                      className="px-3 py-1 rounded-lg text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 transition"
                    >
                      Delete
                    </button>
                  </form>
                </div>
              </div>
            )
          )
        )}
      </div>
    </>
  );
}
