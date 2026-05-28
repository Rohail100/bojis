import Image from "next/image";
import ImagePlaceholder from "@/components/ui/image-placeholder";
import { getImageUrl } from "@/lib/r2";

interface ProductImageProps {
  imageKey: string | null | undefined;
  alt: string;
  className?: string;
  priority?: boolean;
}

export default function ProductImage({
  imageKey,
  alt,
  className = "w-full h-48",
  priority = false,
}: ProductImageProps) {
  const src = getImageUrl(imageKey);

  if (!src) {
    return <ImagePlaceholder className={className} />;
  }

  return (
    <div className={`relative overflow-hidden ${className}`}>
      <Image
        src={src}
        alt={alt}
        fill
        className="object-cover"
        priority={priority}
        loading={"eager"}
        unoptimized
      />
    </div>
  );
}
