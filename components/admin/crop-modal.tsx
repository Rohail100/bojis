"use client";

import { useState, useRef } from "react";
import ReactCrop, { type Crop, type PixelCrop } from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";

interface CropModalProps {
  imageUrl: string;
  onCropComplete: (blob: Blob) => void;
  onClose: () => void;
}

export default function CropModal({ imageUrl, onCropComplete, onClose }: CropModalProps) {
  const [crop, setCrop] = useState<Crop>();
  const [completedCrop, setCompletedCrop] = useState<PixelCrop | null>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  function handleChange(_: PixelCrop, percentCrop: Crop) {
    setCrop(percentCrop);
  }

  async function handleApply() {
    if (!completedCrop || !imgRef.current) return;
    try {
      const img = imgRef.current;
      const canvas = document.createElement("canvas");
      const scaleX = img.naturalWidth / img.width;
      const scaleY = img.naturalHeight / img.height;
      canvas.width = completedCrop.width * scaleX;
      canvas.height = completedCrop.height * scaleY;
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(
        img,
        completedCrop.x * scaleX,
        completedCrop.y * scaleY,
        completedCrop.width * scaleX,
        completedCrop.height * scaleY,
        0,
        0,
        canvas.width,
        canvas.height
      );
      canvas.toBlob(
        (blob) => {
          if (blob) onCropComplete(blob);
        },
        "image/webp",
        0.9
      );
    } catch {
      // ignore
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70">
      <div className="relative w-fit max-w-[calc(100vw-2rem)] mx-4 bg-white dark:bg-gray-800 rounded-2xl overflow-hidden">
        <div className="relative max-h-[85vh] overflow-auto">
          <ReactCrop
            crop={crop}
            onChange={handleChange}
            onComplete={(c) => setCompletedCrop(c)}
            ruleOfThirds
          >
            <img ref={imgRef} src={imageUrl} />
          </ReactCrop>
        </div>
        <div className="flex gap-3 px-4 pb-4 pt-3 border-t border-gray-200 dark:border-gray-700">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleApply}
            disabled={!completedCrop}
            className="flex-1 py-2 bg-teal-600 dark:bg-teal-500 text-white rounded-lg hover:bg-teal-700 dark:hover:bg-teal-600 transition disabled:opacity-50"
          >
            Apply
          </button>
        </div>
      </div>
    </div>
  );
}
