"use client";

import { useState } from "react";
import Image from "next/image";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";

interface ListingGalleryProps {
  listingId: string;
}

export function ListingGallery({ listingId }: ListingGalleryProps): React.JSX.Element {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // Placeholder images - will be replaced with actual listing data in Phase 5
  const images = [
    "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=800&h=600&fit=crop",
    "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&h=600&fit=crop",
  ];

  const handlePrevious = () => {
    setCurrentImageIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setCurrentImageIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  return (
    <div className="space-y-4">
      {/* Main Image */}
      <div className="relative w-full overflow-hidden rounded-lg bg-white border border-[var(--brand-sage)]">
        <div className="relative aspect-square">
          <Image
            src={images[currentImageIndex]}
            alt={`Listing image ${currentImageIndex + 1}`}
            fill
            className="object-cover"
            priority={currentImageIndex === 0}
          />
        </div>

        {/* Image Counter */}
        <div className="absolute top-4 right-4 bg-black/60 text-white px-3 py-1 rounded-full text-sm font-medium">
          {currentImageIndex + 1} / {images.length}
        </div>

        {/* Navigation Buttons */}
        {images.length > 1 && (
          <>
            <button
              onClick={handlePrevious}
              className="absolute left-4 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-white/90 hover:bg-white text-[var(--brand-charcoal)] flex items-center justify-center transition-all duration-150 shadow-lg hover:shadow-xl"
              aria-label="Previous image"
            >
              <ChevronLeftIcon className="h-5 w-5" />
            </button>

            <button
              onClick={handleNext}
              className="absolute right-4 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-white/90 hover:bg-white text-[var(--brand-charcoal)] flex items-center justify-center transition-all duration-150 shadow-lg hover:shadow-xl"
              aria-label="Next image"
            >
              <ChevronRightIcon className="h-5 w-5" />
            </button>
          </>
        )}
      </div>

      {/* Thumbnail Strip */}
      {images.length > 1 && (
        <div className="flex gap-3 overflow-x-auto pb-2">
          {images.map((image, index) => (
            <button
              key={index}
              onClick={() => setCurrentImageIndex(index)}
              className={`relative h-20 w-20 flex-shrink-0 rounded-lg border-2 overflow-hidden transition-all duration-150 ${
                index === currentImageIndex
                  ? "border-[var(--brand-pine)] ring-2 ring-[var(--brand-pine)]/30"
                  : "border-[var(--brand-sage)] hover:border-[var(--brand-pine)]/50"
              }`}
              aria-label={`View image ${index + 1}`}
            >
              <Image
                src={image}
                alt={`Thumbnail ${index + 1}`}
                fill
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}

      {/* Features Badge */}
      <div className="bg-[var(--brand-sage)] border border-[var(--brand-sage)] rounded-lg p-4">
        <p className="text-xs font-medium text-[var(--brand-charcoal)]/70 uppercase tracking-wide mb-3">
          Listing Information
        </p>
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="flex items-center gap-2">
            <div className="h-4 w-4 rounded bg-[var(--brand-pine)]/20 flex items-center justify-center">
              <div className="h-2 w-2 rounded-full bg-[var(--brand-pine)]" />
            </div>
            <span className="text-[var(--brand-charcoal)]">ID: {listingId}</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-4 w-4 rounded bg-[var(--brand-pine)]/20 flex items-center justify-center">
              <div className="h-2 w-2 rounded-full bg-[var(--brand-pine)]" />
            </div>
            <span className="text-[var(--brand-charcoal)]">Phase 5 Ready</span>
          </div>
        </div>
        <p className="text-xs text-[var(--brand-charcoal)]/60 mt-3">
          Real images and listing details will load from the API during Phase 5 implementation.
        </p>
      </div>
    </div>
  );
}
