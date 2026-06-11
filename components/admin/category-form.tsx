"use client";

import { createCategory, updateCategory } from "@/actions/categories";
import { uploadImage } from "@/actions/upload";
import { deleteImage } from "@/actions/delete-image";
import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import imageCompression from "browser-image-compression";
import { getImageUrl } from "@/lib/r2";
import CropModal from "./crop-modal";

interface CategoryFormData {
  name: string;
  slug: string;
  priority: number;
  imageKey?: string | null;
}

interface CategoryFormProps {
  initialData?: CategoryFormData & { id: number };
  onSuccess: () => void;
}

export default function CategoryForm({ initialData, onSuccess }: CategoryFormProps) {
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const initialKey = initialData?.imageKey || "";
  const [imageKey, setImageKey] = useState(initialKey);
  const [error, setError] = useState<string | null>(null);
  const [showCrop, setShowCrop] = useState(false);
  const submittedRef = useRef(false);
  const imageKeyRef = useRef(imageKey);
  imageKeyRef.current = imageKey;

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

      const formData = new FormData();
      formData.append("file", compressed, `${Date.now()}.webp`);
      formData.append("prefix", "categories");

      const result = await uploadImage(formData);
      setImageKey(result.key);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function removeImage() {
    if (imageKey) {
      const wasPersisted = isEdit && initialKey === imageKey;
      if (!wasPersisted) {
        await deleteImage(imageKey);
      }
    }
    setImageKey("");
    setError(null);
  }

  async function handleCropComplete(blob: Blob) {
    const oldKey = imageKey;

    const file = new File([blob], `${Date.now()}.webp`, { type: "image/webp" });
    const formData = new FormData();
    formData.append("file", file);
    const result = await uploadImage(formData);
    setImageKey(result.key);

    const wasPersisted = isEdit && initialKey === oldKey;
    if (!wasPersisted && oldKey) {
      await deleteImage(oldKey);
    }

    setShowCrop(false);
  }

  async function handleCancel() {
    if (imageKey && imageKey !== initialKey) {
      await deleteImage(imageKey);
    }
    submittedRef.current = true;
    onSuccess();
  }

  useEffect(() => {
    return () => {
      if (submittedRef.current) return;
      const key = imageKeyRef.current;
      if (key && key !== initialKey) {
        deleteImage(key).catch(() => {});
      }
    };
  }, []);

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    submittedRef.current = true;
    formData.set("imageKey", imageKey);
    if (isEdit) {
      await updateCategory(initialData.id, formData);
    } else {
      await createCategory(formData);
    }
    onSuccess();
    setLoading(false);
  }

  return (
    <form action={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Image (optional)
        </label>
        <div className="flex items-start gap-4">
          {imageKey ? (
            <div className="relative w-32 h-32 rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-700">
              <img
                src={getImageUrl(imageKey)}
                alt="Category"
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={removeImage}
                className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition"
              >
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
              <button
                type="button"
                onClick={() => setShowCrop(true)}
                className="absolute bottom-1 right-1 p-1 bg-blue-500 text-white rounded-full hover:bg-blue-600 transition"
              >
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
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
            {!imageKey && !uploading && (
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Supported formats: JPEG, PNG, GIF, WebP.<br />Images will be compressed to optimize loading times.
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Name
          </label>
          <input
            name="name"
            required
            defaultValue={initialData?.name}
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
            placeholder="Category name"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Slug
          </label>
          {isEdit ? (
            <input
              name="slug"
              defaultValue={initialData?.slug}
              disabled
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-600 text-gray-500 dark:text-gray-400 cursor-not-allowed outline-none"
            />
          ) : (
            <input
              name="slug"
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
              placeholder="auto-generated"
            />
          )}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Priority
          </label>
          <input
            name="priority"
            type="number"
            defaultValue={initialData?.priority}
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
            placeholder="0"
          />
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
            : isEdit ? "Update Category" : "Add Category"}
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

      {showCrop && createPortal(
        <CropModal
          imageUrl={getImageUrl(imageKey)}
          onCropComplete={handleCropComplete}
          onClose={() => setShowCrop(false)}
        />,
        document.body
      )}
    </form>
  );
}
