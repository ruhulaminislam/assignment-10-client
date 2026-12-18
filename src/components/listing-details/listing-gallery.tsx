"use client";

import { useState } from "react";
import Image from "next/image";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ImageOffIcon,
} from "lucide-react";

interface ListingGalleryProps {
  images: string[];
  title: string;
}

export function ListingGallery({
  images,
  title,
}: ListingGalleryProps): React.JSX.Element {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const imageCount = images.length;
  const currentIndex =
    imageCount > 0 ? Math.min(selectedIndex, imageCount - 1) : 0;
  const currentImage = images[currentIndex];
  const currentImageFailed = currentImage
    ? Boolean(failedImages[currentImage])
    : true;

  const markImageFailed = (url: string): void => {
    setFailedImages((previous) =>
      previous[url] ? previous : { ...previous, [url]: true },
    );
  };

  const showPreviousImage = (): void => {
    if (imageCount <= 1) return;
    setSelectedIndex((currentIndex - 1 + imageCount) % imageCount);
  };

  const showNextImage = (): void => {
    if (imageCount <= 1) return;
    setSelectedIndex((currentIndex + 1) % imageCount);
  };

  if (imageCount === 0) {
    return (
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-[var(--brand-sage)] bg-[var(--brand-sage)]/50 flex flex-col items-center justify-center gap-2 text-[var(--brand-charcoal)]/60">
        <ImageOffIcon className="h-10 w-10" aria-hidden="true" />
        <span className="text-sm font-medium">No images available</span>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Main Image */}
      <div className="relative overflow-hidden rounded-xl border border-[var(--brand-sage)] bg-white shadow-sm">
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--brand-sage)]/50">
          {currentImage && !currentImageFailed ? (
            <Image
              key={`${currentImage}-${currentIndex}`}
              src={currentImage}
              alt={`${title} — image ${currentIndex + 1} of ${imageCount}`}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 58vw"
              className="object-cover"
              onError={() => markImageFailed(currentImage)}
            />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[var(--brand-sage)]/60 text-[var(--brand-charcoal)]/60">
              <ImageOffIcon className="h-10 w-10" aria-hidden="true" />
              <span className="text-sm font-medium">Image unavailable</span>
            </div>
          )}
        </div>

        {imageCount > 1 && (
          <>
            <span
              className="absolute right-4 top-4 rounded-full bg-[var(--brand-charcoal)]/75 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm"
              aria-live="polite"
            >
              {currentIndex + 1} / {imageCount}
            </span>

            <button
              type="button"
              onClick={showPreviousImage}
              aria-label="Previous image"
              className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full bg-white/95 text-[var(--brand-charcoal)] shadow-md transition-all duration-150 hover:bg-white hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)] focus-visible:ring-offset-2"
            >
              <ChevronLeftIcon className="h-5 w-5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={showNextImage}
              aria-label="Next image"
              className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full bg-white/95 text-[var(--brand-charcoal)] shadow-md transition-all duration-150 hover:bg-white hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)] focus-visible:ring-offset-2"
            >
              <ChevronRightIcon className="h-5 w-5" aria-hidden="true" />
            </button>
          </>
        )}
      </div>

      {/* Thumbnail Strip */}
      {imageCount > 1 && (
        <div
          className="flex gap-3 overflow-x-auto pb-1"
          aria-label="Listing image thumbnails"
        >
          {images.map((image, index) => {
            const isActive = index === currentIndex;
            const imageFailed = Boolean(failedImages[image]);

            return (
              <button
                key={`${image}-${index}`}
                type="button"
                onClick={() => setSelectedIndex(index)}
                aria-label={`View image ${index + 1} of ${imageCount}`}
                aria-pressed={isActive}
                className={`relative h-20 w-20 sm:h-24 sm:w-24 shrink-0 overflow-hidden rounded-lg border-2 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)] focus-visible:ring-offset-2 ${
                  isActive
                    ? "border-[var(--brand-pine)] ring-2 ring-[var(--brand-pine)]/25"
                    : "border-[var(--brand-sage)] hover:border-[var(--brand-pine)]/50"
                }`}
              >
                {imageFailed ? (
                  <span className="absolute inset-0 flex items-center justify-center bg-[var(--brand-sage)]/70 text-[var(--brand-charcoal)]/50">
                    <ImageOffIcon className="h-5 w-5" aria-hidden="true" />
                  </span>
                ) : (
                  <Image
                    src={image}
                    alt=""
                    fill
                    sizes="96px"
                    className="object-cover"
                    onError={() => markImageFailed(image)}
                  />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
