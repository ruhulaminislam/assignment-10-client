"use client";

import Image from "next/image";
import { Star, Shield, MessageCircle } from "lucide-react";

interface SellerInfoProps {
  listingId: string;
}

export function SellerInfo({ listingId }: SellerInfoProps): React.JSX.Element {
  // Placeholder seller data - will be replaced with actual seller data in Phase 5
  const seller = {
    id: "seller-123",
    name: "Ahmed's Electronics",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop",
    rating: 4.8,
    reviewCount: 127,
    totalListings: 24,
    joinDate: "Member since Jan 2023",
    isVerified: true,
  };

  return (
    <div className="bg-white border border-[var(--brand-sage)] rounded-lg p-6 space-y-4">
      {/* Seller Header */}
      <div className="flex items-start gap-4">
        <div className="relative h-14 w-14 flex-shrink-0">
          <Image
            src={seller.image}
            alt={seller.name}
            fill
            className="rounded-full object-cover"
          />
          {seller.isVerified && (
            <div className="absolute -bottom-1 -right-1 h-5 w-5 rounded-full bg-[var(--brand-pine)] flex items-center justify-center">
              <Shield className="h-3 w-3 text-[var(--brand-ivory)]" />
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-[var(--brand-charcoal)] truncate">{seller.name}</h3>
            {seller.isVerified && (
              <span
                className="flex-shrink-0 h-5 px-2 rounded-full text-xs font-medium bg-green-100 text-green-700"
                title="Verified seller"
              >
                Verified
              </span>
            )}
          </div>
          <p className="text-sm text-[var(--brand-charcoal)]/70">{seller.joinDate}</p>
        </div>
      </div>

      {/* Rating and Stats */}
      <div className="space-y-3 py-3 border-y border-[var(--brand-sage)]">
        {/* Rating */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className={`h-4 w-4 ${
                  i < Math.floor(seller.rating)
                    ? "fill-amber-400 text-amber-400"
                    : "text-[var(--brand-sage)]"
                }`}
              />
            ))}
          </div>
          <span className="text-sm font-medium text-[var(--brand-charcoal)]">
            {seller.rating}
          </span>
          <span className="text-sm text-[var(--brand-charcoal)]/70">
            ({seller.reviewCount} reviews)
          </span>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-[var(--brand-sage)] rounded-lg p-3 text-center">
            <p className="text-lg font-bold text-[var(--brand-pine)]">{seller.totalListings}</p>
            <p className="text-xs text-[var(--brand-charcoal)]/70">Active Listings</p>
          </div>
          <div className="bg-[var(--brand-sage)] rounded-lg p-3 text-center">
            <p className="text-lg font-bold text-[var(--brand-pine)]">24h</p>
            <p className="text-xs text-[var(--brand-charcoal)]/70">Response Time</p>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="space-y-2">
        <button
          className="w-full h-10 rounded-lg border border-[var(--brand-pine)] text-[var(--brand-pine)] font-medium text-sm hover:bg-[var(--brand-pine)]/5 transition-colors duration-150 flex items-center justify-center gap-2"
          disabled
          title="Message Seller - Available in Phase 5"
        >
          <MessageCircle className="h-4 w-4" />
          <span>Message Seller</span>
        </button>

        <a
          href={`/dashboard/seller/${seller.id}`}
          className="w-full h-10 rounded-lg bg-[var(--brand-sage)] text-[var(--brand-charcoal)] font-medium text-sm hover:bg-[var(--brand-sage)]/80 transition-colors duration-150 flex items-center justify-center"
        >
          View Store
        </a>
      </div>

      {/* Trust Indicators */}
      <div className="bg-[var(--brand-sage)] rounded-lg p-3 space-y-2">
        <p className="text-xs font-medium text-[var(--brand-charcoal)]/70 uppercase tracking-wide">
          Seller Badges
        </p>
        <div className="flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded bg-white border border-[var(--brand-sage)] text-xs font-medium text-[var(--brand-charcoal)]">
            <Shield className="h-3 w-3 text-[var(--brand-pine)]" />
            Verified
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded bg-white border border-[var(--brand-sage)] text-xs font-medium text-[var(--brand-charcoal)]">
            ⭐ Highly Rated
          </span>
        </div>
      </div>

      {/* API Integration Note */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
        <p className="text-xs text-blue-700">
          ℹ️ Seller information is placeholder. Real seller data and messaging will be available in
          Phase 5.
        </p>
      </div>
    </div>
  );
}
