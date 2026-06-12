"use client";

import { createProduct, updateProduct } from "@/actions/products";
import { uploadImage } from "@/actions/upload";
import { deleteImage } from "@/actions/delete-image";
import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import imageCompression from "browser-image-compression";
import { getImageUrl } from "@/lib/r2";
import CropModal from "./crop-modal";

interface CategoryOption {
  name: string;
  slug: string;
}

interface VariantData {
  name: string;
  price: number;
}

interface ProductFormData {
  title: string;
  slug: string;
  description: string;
  price: number;
  category: string;
  brand: string;
  imageKeys?: string[];
  variants?: VariantData[];
}

interface ProductFormProps {
  categories?: CategoryOption[];
  initialData?: ProductFormData & { id: number };
  onSuccess: () => void;
}

export default function ProductForm({ categories, initialData, onSuccess }: ProductFormProps) {
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const initialKeys = initialData?.imageKeys ?? [];
  const [imageKeys, setImagesKey] = useState<string[]>(initialKeys);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [variants, setVariants] = useState<{ name: string; price: string }[]>(
    initialData?.variants?.map((v) => ({ name: v.name, price: String(v.price) })) ?? []
  );
  const submittedRef = useRef(false);
  const imageKeysRef = useRef(imageKeys);
  imageKeysRef.current = imageKeys;

  const isEdit = !!initialData;

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setError(null);
    setUploading(true);

    try {
      for (const file of Array.from(files)) {
        const compressed = await imageCompression(file, {
          maxSizeMB: 1,
          maxWidthOrHeight: 1920,
          useWebWorker: true,
          fileType: "image/webp",
        });

        const formData = new FormData();
        formData.append("file", compressed, `${Date.now()}.webp`);

        const result = await uploadImage(formData);
        setImagesKey((prev) => [...prev, result.key]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function removeImage(index: number) {
    const key = imageKeys[index];
    if (key) {
      const wasPersisted = isEdit && initialKeys.includes(key);
      if (!wasPersisted) {
        await deleteImage(key);
      }
    }
    setImagesKey((prev) => prev.filter((_, i) => i !== index));
    setError(null);
  }

  function moveImageUp(index: number) {
    if (index === 0) return;
    setImagesKey((prev) => {
      const next = [...prev];
      [next[index - 1], next[index]] = [next[index], next[index - 1]];
      return next;
    });
  }

  function moveImageDown(index: number) {
    if (index >= imageKeys.length - 1) return;
    setImagesKey((prev) => {
      const next = [...prev];
      [next[index], next[index + 1]] = [next[index + 1], next[index]];
      return next;
    });
  }

  async function handleCropComplete(blob: Blob) {
    if (editingIndex === null) return;
    const oldKey = imageKeys[editingIndex];

    const file = new File([blob], `${Date.now()}.webp`, { type: "image/webp" });
    const formData = new FormData();
    formData.append("file", file);
    const result = await uploadImage(formData);

    setImagesKey((prev) => {
      const next = [...prev];
      next[editingIndex] = result.key;
      return next;
    });

    const wasPersisted = isEdit && initialKeys.includes(oldKey);
    if (!wasPersisted) {
      await deleteImage(oldKey);
    }

    setEditingIndex(null);
  }

  async function handleCancel() {
    const newKeys = imageKeys.filter((k) => !initialKeys.includes(k));
    await Promise.allSettled(newKeys.map((key) => deleteImage(key)));
    submittedRef.current = true;
    onSuccess();
  }

  useEffect(() => {
    return () => {
      if (!submittedRef.current) {
        const newKeys = imageKeysRef.current.filter((k) => !initialKeys.includes(k));
        for (const key of newKeys) {
          deleteImage(key).catch(() => {});
        }
      }
    };
  }, []);

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    submittedRef.current = true;
    formData.set("imageKeys", JSON.stringify(imageKeys));
    formData.set("variants", JSON.stringify(variants));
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
          Images
        </label>
        <div className="flex flex-wrap gap-3">
          {imageKeys.map((key, i) => (
            <div
              key={i}
              className="relative w-24 h-24 rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-700"
            >
              <img
                src={getImageUrl(key)}
                alt={`Product image ${i + 1}`}
                className="w-full h-full object-cover"
              />
              {imageKeys.length > 1 && i > 0 && (
                <button
                  type="button"
                  onClick={() => moveImageUp(i)}
                  className="absolute top-1 left-1 p-1 bg-black/50 text-white rounded-full hover:bg-black/70 transition"
                >
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                  </svg>
                </button>
              )}
              {imageKeys.length > 1 && i < imageKeys.length - 1 && (
                <button
                  type="button"
                  onClick={() => moveImageDown(i)}
                  className="absolute bottom-1 left-1 p-1 bg-black/50 text-white rounded-full hover:bg-black/70 transition"
                >
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
              )}
              <button
                type="button"
                onClick={() => removeImage(i)}
                className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition"
              >
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
              <button
                type="button"
                onClick={() => setEditingIndex(i)}
                className="absolute bottom-1 right-1 p-1 bg-blue-500 text-white rounded-full hover:bg-blue-600 transition"
              >
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                </svg>
              </button>
            </div>
          ))}
          <label className="w-24 h-24 flex flex-col items-center justify-center border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg cursor-pointer hover:border-teal-500 dark:hover:border-teal-400 transition">
            <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span className="text-xs text-gray-500 mt-1">Add</span>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => handleFiles(e.target.files)}
              className="hidden"
              disabled={uploading}
            />
          </label>
        </div>
        {uploading && (
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">Compressing and uploading...</p>
        )}
        {error && (
          <p className="text-sm text-red-500 mt-2">{error}</p>
        )}
        {imageKeys.length === 0 && !uploading && (
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
            Supported formats: JPEG, PNG, GIF, WebP.<br />Images will be compressed to optimize loading times.
          </p>
        )}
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
            Brand
          </label>
          <input
            name="brand"
            defaultValue={initialData?.brand}
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
            placeholder="Optional"
          />
        </div>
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

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Variants
        </label>
        <div className="space-y-2">
          {variants.map((v, i) => (
            <div key={i} className="flex gap-2 items-start">
              <input
                type="text"
                value={v.name}
                onChange={(e) =>
                  setVariants((prev) =>
                    prev.map((x, j) => (j === i ? { ...x, name: e.target.value } : x))
                  )
                }
                placeholder="e.g. Small, 1kg"
                className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none text-sm"
              />
              <input
                type="number"
                step="0.01"
                value={v.price}
                onChange={(e) =>
                  setVariants((prev) =>
                    prev.map((x, j) => (j === i ? { ...x, price: e.target.value } : x))
                  )
                }
                placeholder="Price"
                className="w-28 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none text-sm"
              />
              <button
                type="button"
                onClick={() => setVariants((prev) => prev.filter((_, j) => j !== i))}
                className="px-2 py-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => setVariants((prev) => [...prev, { name: "", price: "" }])}
            className="text-sm text-teal-600 dark:text-teal-400 hover:underline"
          >
            + Add variant
          </button>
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
            onClick={handleCancel}
            className="px-6 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition"
          >
            Cancel
          </button>
        )}
      </div>

      {editingIndex !== null && createPortal(
        <CropModal
          imageUrl={getImageUrl(imageKeys[editingIndex])}
          onCropComplete={handleCropComplete}
          onClose={() => setEditingIndex(null)}
        />,
        document.body
      )}
    </form>
  );
}
