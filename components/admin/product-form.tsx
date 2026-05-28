"use client";

import { createProduct, updateProduct } from "@/actions/products";
import { uploadImage } from "@/actions/upload";
import { deleteImage } from "@/actions/delete-image";
import { useState } from "react";
import imageCompression from "browser-image-compression";
import { getImageUrl } from "@/lib/r2";

interface CategoryOption {
  name: string;
  slug: string;
}

interface ProductFormData {
  title: string;
  slug: string;
  description: string;
  price: number;
  category: string;
  imageKey?: string | null;
}

interface ProductFormProps {
  categories?: CategoryOption[];
  initialData?: ProductFormData & { id: number };
  onSuccess: () => void;
}

export default function ProductForm({ categories, initialData, onSuccess }: ProductFormProps) {
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(
    initialData?.imageKey ? getImageUrl(initialData.imageKey) : null
  );
  const [imageKey, setImageKey] = useState(initialData?.imageKey || "");
  const [error, setError] = useState<string | null>(null);

  const isEdit = !!initialData;

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    setUploading(true);

    try {
      const compressed = await imageCompression(file, {
        maxSizeMB: 1,
        maxWidthOrHeight: 1920,
        useWebWorker: true,
        fileType: "image/webp",
      });

      const previewUrl = URL.createObjectURL(compressed);
      setPreview(previewUrl);

      const formData = new FormData();
      formData.append("file", compressed, `${Date.now()}.webp`);

      const result = await uploadImage(formData);
      setImageKey(result.key);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
      setPreview(null);
    } finally {
      setUploading(false);
    }
  }

  async function removeImage() {
    if (imageKey) {
      const isNewUpload = isEdit && initialData?.imageKey && imageKey !== initialData.imageKey;
      if (!isEdit || isNewUpload) {
        await deleteImage(imageKey);
      }
    }
    setPreview(null);
    setImageKey("");
    setError(null);
  }

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    formData.set("imageKey", imageKey);
    if (isEdit) {
      await updateProduct(initialData.id, formData);
    } else {
      await createProduct(formData);
    }
    onSuccess();
    setLoading(false);
  }

  return (
    <form action={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Image
        </label>
        <div className="flex items-start gap-4">
          {preview ? (
            <div
              className="relative w-32 h-32 rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-700 bg-cover bg-center"
              style={{ backgroundImage: `url(${preview})` }}
            >
              <button
                type="button"
                onClick={removeImage}
                className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition"
              >
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          ) : (
            <label className="w-32 h-32 flex flex-col items-center justify-center border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg cursor-pointer hover:border-teal-500 dark:hover:border-teal-400 transition">
              <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span className="text-xs text-gray-500 mt-1">Upload</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                className="hidden"
                disabled={uploading}
              />
            </label>
          )}
          <div className="flex-1">
            {uploading && (
              <p className="text-sm text-gray-500 dark:text-gray-400">Compressing and uploading...</p>
            )}
            {error && (
              <p className="text-sm text-red-500">{error}</p>
            )}
            {!preview && !uploading && (
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Supported formats: JPEG, PNG, GIF, WebP.<br />Images will be compressed to optimize loading times.
              </p>
            )}
          </div>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Title
        </label>
        <input
          name="title"
          required
          defaultValue={initialData?.title}
          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
          placeholder="Product name"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Slug
        </label>
        <input
          name="slug"
          defaultValue={initialData?.slug}
          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
          placeholder="auto-generated if empty"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Description
        </label>
        <textarea
          name="description"
          rows={3}
          defaultValue={initialData?.description}
          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none resize-none"
          placeholder="Product description"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Price
          </label>
          <input
            name="price"
            type="number"
            step="0.01"
            required
            defaultValue={initialData?.price}
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
            placeholder="0.00"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Category
          </label>
          <select
            name="category"
            defaultValue={initialData?.category || ""}
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
          >
            <option value="">None</option>
            {categories?.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={loading || uploading}
          className="flex-1 bg-teal-600 dark:bg-teal-500 text-white py-2 rounded-lg hover:bg-teal-700 dark:hover:bg-teal-600 transition disabled:opacity-50"
        >
          {loading
            ? isEdit ? "Updating..." : "Creating..."
            : isEdit ? "Update Product" : "Add Product"}
        </button>
        {isEdit && (
          <button
            type="button"
            onClick={onSuccess}
            className="px-6 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
