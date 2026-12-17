"use client";

import Image from "next/image";
import Link from "next/link";
import { MapPin, Eye } from "lucide-react";

interface RelatedListingsProps {
  listingId: string;
}

export function RelatedListings({ listingId }: RelatedListingsProps): React.JSX.Element {
  // Placeholder related listings - will be fetched from API in Phase 5
  const relatedListings = [
    {
      id: "listing-2",
      title: "iPhone 13 Pro Max",
      price: 85000,
      image: "https://images.unsplash.com/photo-1511707267537-b85faf00021e?w=400&h=300&fit=crop",
      location: "Dhaka",
      condition: "like-new",
      views: 256,
    },
    {
      id: "listing-3",
      title: "MacBook Pro M1",
      price: 150000,
      image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400&h=300&fit=crop",
      location: "Dhaka",
      condition: "used",
      views: 189,
    },
    {
      id: "listing-4",
      title: "iPad Air 5",
      price: 72000,
      image: "https://images.unsplash.com/photo-1530330519f33bfbe16b87e5fbc79aae6a1c0ee5?w=400&h=300&fit=crop",
      location: "Dhaka",
      condition: "new",
      views: 412,
    },
    {
      id: "listing-5",
      title: "Apple Watch Series 8",
      price: 35000,
      image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=300&fit=crop",
      location: "Dhaka",
      condition: "like-new",
      views: 523,
    },
    {
      id: "listing-6",
      title: "AirPods Pro",
      price: 18000,
      image: "https://images.unsplash.com/photo-1484704849700-f032a568e944?w=400&h=300&fit=crop",
      location: "Dhaka",
      condition: "new",
      views: 678,
    },
    {
      id: "listing-7",
      title: "Samsung Galaxy Buds",
      price: 12000,
      image: "https://images.unsplash.com/photo-1487215078519-e21cc028cb29?w=400&h=300&fit=crop",
      location: "Dhaka",
      condition: "like-new",
      views: 432,
    },
  ];

  const conditionColors: Record<
    string,
    { bg: string; text: string }
  > = {
    new: {
      bg: "bg-green-100",
      text: "text-green-700",
    },
    "like-new": {
      bg: "bg-emerald-100",
      text: "text-emerald-700",
    },
    used: {
      bg: "bg-amber-100",
      text: "text-amber-700",
    },
    refurbished: {
      bg: "bg-blue-100",
      text: "text-blue-700",
    },
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl sm:text-3xl font-bold text-[var(--brand-charcoal)] mb-2">
          More from This Seller
        </h2>
        <p className="text-sm text-[var(--brand-charcoal)]/70">
          Check out other products from Ahmed&apos;s Electronics
        </p>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {relatedListings.map((listing) => {
          const conditionColor = conditionColors[listing.condition] || conditionColors.used;

          return (
            <Link
              key={listing.id}
              href={`/listings/${listing.id}`}
              className="group bg-white border border-[var(--brand-sage)] rounded-lg overflow-hidden hover:border-[var(--brand-pine)]/30 hover:shadow-lg transition-all duration-150"
            >
              {/* Image Container */}
              <div className="relative h-48 overflow-hidden bg-[var(--brand-sage)]">
                <Image
                  src={listing.image}
                  alt={listing.title}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-300"
                />

                {/* Condition Badge */}
                <div className={`absolute top-3 right-3 px-2 py-1 rounded text-xs font-medium ${conditionColor.bg} ${conditionColor.text}`}>
                  {listing.condition === "like-new"
                    ? "Like New"
                    : listing.condition.charAt(0).toUpperCase() +
                      listing.condition.slice(1)}
                </div>

                {/* Views Indicator */}
                <div className="absolute bottom-3 left-3 bg-black/60 text-white px-2 py-1 rounded text-xs font-medium flex items-center gap-1">
                  <Eye className="h-3 w-3" />
                  {listing.views}
                </div>
              </div>

              {/* Content */}
              <div className="p-4 space-y-3">
                {/* Title */}
                <h3 className="font-semibold text-[var(--brand-charcoal)] line-clamp-2 group-hover:text-[var(--brand-pine)] transition-colors">
                  {listing.title}
                </h3>

                {/* Price */}
                <p className="text-xl font-bold text-[var(--brand-pine)]">
                  ৳{listing.price.toLocaleString("en-BD")}
                </p>

                {/* Location */}
                <div className="flex items-center gap-1 text-sm text-[var(--brand-charcoal)]/70">
                  <MapPin className="h-4 w-4" />
                  <span>{listing.location}</span>
                </div>

                {/* CTA Button */}
                <button
                  className="w-full h-9 rounded-lg border border-[var(--brand-sage)] text-[var(--brand-charcoal)] font-medium text-sm hover:bg-[var(--brand-sage)] transition-colors duration-150 mt-auto"
                  onClick={(e) => {
                    e.preventDefault();
                  }}
                >
                  View Details
                </button>
              </div>
            </Link>
          );
        })}
      </div>

      {/* API Integration Note */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-xs text-blue-700">
          ℹ️ Related listings use placeholder data. In Phase 5, related listings will be fetched
          dynamically based on the seller&apos;s other products and similar categories.
        </p>
      </div>
    </div>
  );
}
