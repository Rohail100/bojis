"use client";

import { useState } from "react";
import CategoryForm from "./category-form";
import { deleteCategory, toggleCategory } from "@/actions/categories";

interface CategoryData {
  _id: string;
  name: string;
  slug: string;
  priority: number;
  active: boolean;
  imageKey?: string;
}

export default function CategoryList({
  categories,
}: {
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
            Add Category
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
            <CategoryForm onSuccess={() => setShowAddForm(false)} />
          </div>
        )}
      </div>

      <div className="space-y-3">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
          Existing Categories
        </h2>
        {categories.length === 0 ? (
          <p className="text-gray-500 dark:text-gray-500 text-center py-8">No categories yet</p>
        ) : (
          categories.map((c) =>
            editingId === c._id ? (
              <div
                key={c._id}
                className="bg-white/70 dark:bg-gray-800/70 backdrop-blur rounded-xl shadow p-4"
              >
                <CategoryForm
                  initialData={c}
                  onSuccess={() => setEditingId(null)}
                />
              </div>
            ) : (
              <div
                key={c._id}
                className="bg-white/70 dark:bg-gray-800/70 backdrop-blur rounded-xl shadow p-4 flex items-center justify-between"
              >
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">{c.name}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    /{c.slug} &middot; Priority: {c.priority}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <form action={toggleCategory.bind(null, c._id)}>
                    <button
                      type="submit"
                      className={`px-3 py-1 rounded-lg text-sm transition ${
                        c.active
                          ? "text-teal-600 dark:text-teal-400 hover:bg-teal-50 dark:hover:bg-teal-900/30"
                          : "text-gray-400 dark:text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-700"
                      }`}
                    >
                      {c.active ? "Active" : "Inactive"}
                    </button>
                  </form>
                  <button
                    onClick={() => setEditingId(c._id)}
                    className="px-3 py-1 rounded-lg text-sm text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/30 transition"
                  >
                    Edit
                  </button>
                  <form action={deleteCategory.bind(null, c._id)}>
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
