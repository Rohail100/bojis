"use client";

import { updateBannerSettings } from "@/actions/settings";
import { uploadImage } from "@/actions/upload";
import { deleteImage } from "@/actions/delete-image";
import { useState } from "react";
import imageCompression from "browser-image-compression";
import { getImageUrl } from "@/lib/r2";

interface BannerSettings {
  id: number;
  headline: string;
  subheadline: string;
  ctaText: string;
  ctaLink: string;
  imageKey: string | null;
  socialFacebook: string | null;
  socialInstagram: string | null;
  socialWhatsapp: string | null;
  socialWhatsappUk: string | null;
}

interface SettingsFormProps {
  initialData?: BannerSettings;
}

export default function SettingsForm({ initialData }: SettingsFormProps) {
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(
    initialData?.imageKey ? getImageUrl(initialData.imageKey) : null
  );
  const [imageKey, setImageKey] = useState(initialData?.imageKey || "");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    setSuccess(false);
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
      formData.append("prefix", "settings");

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
      const isNewUpload = initialData?.imageKey && imageKey !== initialData.imageKey;
      if (!initialData || isNewUpload) {
        await deleteImage(imageKey);
      }
    }
    setPreview(null);
    setImageKey("");
    setError(null);
    setSuccess(false);
  }

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    setError(null);
    setSuccess(false);
    formData.set("imageKey", imageKey);
    await updateBannerSettings(formData);
    setSuccess(true);
    setLoading(false);
  }

  return (
    <form action={handleSubmit} className="space-y-6">
      {success && (
        <div className="p-3 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded-lg text-sm">
          Settings saved successfully!
        </div>
      )}
      {error && (
        <div className="p-3 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 rounded-lg text-sm">
          {error}
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Banner Image
        </label>
        <div className="flex items-start gap-4">
          {preview ? (
            <div
              className="relative w-48 h-32 rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-700 bg-cover bg-center"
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
            <label className="w-48 h-32 flex flex-col items-center justify-center border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg cursor-pointer hover:border-teal-500 dark:hover:border-teal-400 transition">
              <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span className="text-xs text-gray-500 mt-1">Upload Image</span>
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
            {!preview && !uploading && (
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Recommended: 1200x600px or similar aspect ratio. Images compressed to WebP.
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Headline
          </label>
          <input
            name="headline"
            defaultValue={initialData?.headline}
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
            placeholder="Main headline text"
          />
        </div>
        <div className="col-span-2">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Subheadline
          </label>
          <input
            name="subheadline"
            defaultValue={initialData?.subheadline}
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
            placeholder="Secondary text"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Button Text
          </label>
          <input
            name="ctaText"
            defaultValue={initialData?.ctaText ?? "Shop Now"}
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
            placeholder="Shop Now"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Button Link
          </label>
          <input
            name="ctaLink"
            defaultValue={initialData?.ctaLink ?? "/products"}
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
            placeholder="/products"
          />
        </div>
      </div>

      <div>
        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Social Links (optional)</h3>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Facebook URL</label>
            <input
              name="socialFacebook"
              defaultValue={initialData?.socialFacebook ?? ""}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
              placeholder="https://facebook.com/..."
            />
          </div>
          <div>
            <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Instagram URL</label>
            <input
              name="socialInstagram"
              defaultValue={initialData?.socialInstagram ?? ""}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
              placeholder="https://instagram.com/..."
            />
          </div>
          <div>
            <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">WhatsApp Number</label>
            <input
              name="socialWhatsapp"
              defaultValue={initialData?.socialWhatsapp ?? ""}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
              placeholder="+923001234567"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">WhatsApp Number UK</label>
            <input
              name="socialWhatsappUk"
              defaultValue={initialData?.socialWhatsappUk ?? ""}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
              placeholder="+447700123456"
            />
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={loading || uploading}
        className="w-full bg-teal-600 dark:bg-teal-500 text-white py-2 rounded-lg hover:bg-teal-700 dark:hover:bg-teal-600 transition disabled:opacity-50"
      >
        {loading ? "Saving..." : "Save Settings"}
      </button>
    </form>
  );
}
