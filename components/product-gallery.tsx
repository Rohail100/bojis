"use client";

import { useState } from "react";
import Image from "next/image";
import { getImageUrl } from "@/lib/r2";
import ProductImage from "@/components/ui/product-image";
import { useBreakpoint } from "@/contexts/breakpoint-context";

interface ProductGalleryProps {
  imageKeys: string[];
  alt: string;
}

function ThumbnailButton({
  imageKey,
  alt,
  index,
  selected,
  size,
  onSelect,
}: {
  imageKey: string | null;
  alt: string;
  index: number;
  selected: boolean;
  size: string;
  onSelect: () => void;
}) {
  if (!imageKey) {
    return <div className={`${size} flex-shrink-0 rounded-lg bg-teal-50 dark:bg-teal-900/30`} />;
  }

  return (
    <button
      onClick={onSelect}
      className={`${size} flex-shrink-0 rounded-lg overflow-hidden border-2 transition ${
        selected
          ? "border-teal-500 ring-2 ring-teal-500/30"
          : "border-transparent hover:border-gray-300 dark:hover:border-gray-600"
      }`}
    >
      <div className="relative w-full h-full">
        <Image
          src={getImageUrl(imageKey)}
          alt={`${alt} ${index + 1}`}
          fill
          className="object-cover"
          unoptimized
        />
      </div>
    </button>
  );
}

export default function ProductGallery({ imageKeys, alt }: ProductGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const { isMobile } = useBreakpoint();
  const hasImages = imageKeys.length > 0;

  return (
    <div className="flex gap-4">
      {!isMobile && (
        <div className="flex flex-col gap-2">
          {!hasImages ? (
            <ThumbnailButton imageKey={null} alt={alt} index={0} selected={false} size="w-20 h-20" onSelect={() => {}} />
          ) : (
            imageKeys.map((key, i) => (
              <ThumbnailButton
                key={key}
                imageKey={key}
                alt={alt}
                index={i}
                selected={i === selectedIndex}
                size="w-20 h-20"
                onSelect={() => setSelectedIndex(i)}
              />
            ))
          )}
        </div>
      )}

      <div className="relative flex-1 min-w-0 rounded-lg overflow-hidden">
        <ProductImage
          imageKey={hasImages ? imageKeys[selectedIndex] : null}
          alt={alt}
          priority
        />

        {isMobile && (
          <div className="absolute bottom-0 left-0 right-0 flex justify-center gap-2 p-3 bg-gradient-to-t from-black/50 to-transparent">
            {!hasImages ? (
              <ThumbnailButton imageKey={null} alt={alt} index={0} selected={false} size="w-10 h-10" onSelect={() => {}} />
            ) : (
              imageKeys.map((key, i) => (
                <ThumbnailButton
                  key={key}
                  imageKey={key}
                  alt={alt}
                  index={i}
                  selected={i === selectedIndex}
                  size="w-10 h-10"
                  onSelect={() => setSelectedIndex(i)}
                />
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
