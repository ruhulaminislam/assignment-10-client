"use client";

import { Heart, MapPin, Tag, Package } from "lucide-react";

interface ListingInfoProps {
  listingId: string;
}

export function ListingInfo({ listingId }: ListingInfoProps): React.JSX.Element {
  // Placeholder data - will be replaced with actual listing data in Phase 5
  const listing = {
    title: "Samsung Galaxy S21 - Excellent Condition",
    description:
      "Barely used Samsung Galaxy S21 in excellent condition. Comes with original box, charger, and all accessories. No scratches or damage. Screen protector applied since day one.",
    price: 45000,
    condition: "like-new",
    category: "Electronics",
    location: "Dhaka",
    views: 342,
    postedDate: "2 days ago",
  };

  const conditionBadgeColors: Record<string, { bg: string; text: string; label: string }> = {
    new: {
      bg: "bg-green-100",
      text: "text-green-700",
      label: "New",
    },
    "like-new": {
      bg: "bg-emerald-100",
      text: "text-emerald-700",
      label: "Like New",
    },
    used: {
      bg: "bg-amber-100",
      text: "text-amber-700",
      label: "Used",
    },
    refurbished: {
      bg: "bg-blue-100",
      text: "text-blue-700",
      label: "Refurbished",
    },
  };

  const conditionColor = conditionBadgeColors[listing.condition] || conditionBadgeColors.used;

  return (
    <div className="bg-white border border-[var(--brand-sage)] rounded-lg p-6 space-y-6">
      {/* Title and Wishlist */}
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1">
            <h1 className="text-2xl sm:text-3xl font-bold text-[var(--brand-charcoal)] leading-tight">
              {listing.title}
            </h1>
          </div>
          <button
            className="flex-shrink-0 h-10 w-10 rounded-full border border-[var(--brand-sage)] text-[var(--brand-charcoal)] flex items-center justify-center hover:bg-[var(--brand-sage)] hover:border-[var(--brand-pine)] transition-all duration-150"
            aria-label="Add to wishlist"
            title="Add to wishlist"
          >
            <Heart className="h-5 w-5" />
          </button>
        </div>

        {/* Meta Information */}
        <div className="flex flex-wrap gap-4 text-sm text-[var(--brand-charcoal)]/70">
          <div className="flex items-center gap-1">
            <Package className="h-4 w-4" />
            <span>Posted {listing.postedDate}</span>
          </div>
          <div className="flex items-center gap-1">
            <Tag className="h-4 w-4" />
            <span>{listing.views} views</span>
          </div>
        </div>
      </div>

      {/* Price Section */}
      <div className="space-y-2">
        <p className="text-sm font-medium text-[var(--brand-charcoal)]/70">Price</p>
        <p className="text-4xl font-bold text-[var(--brand-pine)]">
          ৳{listing.price.toLocaleString("en-BD")}
        </p>
      </div>

      {/* Condition Badge */}
      <div className="space-y-2">
        <p className="text-sm font-medium text-[var(--brand-charcoal)]/70">Condition</p>
        <div
          className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium ${conditionColor.bg} ${conditionColor.text}`}
        >
          <Package className="h-4 w-4" />
          <span>{conditionColor.label}</span>
        </div>
      </div>

      {/* Category and Location */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <p className="text-sm font-medium text-[var(--brand-charcoal)]/70">Category</p>
          <div className="inline-flex items-center gap-2 text-[var(--brand-charcoal)]">
            <Tag className="h-4 w-4 text-[var(--brand-pine)]" />
            <span className="font-medium">{listing.category}</span>
          </div>
        </div>
        <div className="space-y-2">
          <p className="text-sm font-medium text-[var(--brand-charcoal)]/70">Location</p>
          <div className="inline-flex items-center gap-2 text-[var(--brand-charcoal)]">
            <MapPin className="h-4 w-4 text-[var(--brand-pine)]" />
            <span className="font-medium">{listing.location}</span>
          </div>
        </div>
      </div>

      {/* Description */}
      <div className="space-y-3 pt-4 border-t border-[var(--brand-sage)]">
        <p className="text-sm font-medium text-[var(--brand-charcoal)]/70">Description</p>
        <p className="text-[var(--brand-charcoal)] leading-relaxed">{listing.description}</p>
      </div>

      {/* API Ready Note */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
        <p className="text-xs text-blue-700">
          ℹ️ This listing uses placeholder data. Real data will load from the API in Phase 5.
        </p>
      </div>
    </div>
  );
}
