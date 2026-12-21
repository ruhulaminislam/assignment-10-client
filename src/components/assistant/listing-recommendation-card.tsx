"use client";

import { ListingRecommendation } from "@/lib/stores/assistant-store";
import { Badge } from "@/components/ui/badge";
import { MapPin, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

interface ListingRecommendationCardProps {
  listing: ListingRecommendation;
}

export function ListingRecommendationCard({
  listing,
}: ListingRecommendationCardProps) {
  return (
    <div className="bg-white border border-[var(--brand-sage)] rounded-lg overflow-hidden hover:border-[var(--brand-pine)] transition-colors">
      <div className="flex gap-3 p-3">
        {/* Image */}
        <div className="w-20 h-20 bg-[var(--brand-sage)] rounded-md overflow-hidden shrink-0">
          {listing.images && listing.images.length > 0 ? (
            <img
              src={listing.images[0]}
              alt={listing.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Eye className="h-6 w-6 text-[var(--brand-charcoal)]/30" />
            </div>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <h4 className="font-heading font-semibold text-sm text-[var(--brand-charcoal)] truncate mb-1">
            {listing.title}
          </h4>
          <p className="text-xs text-[var(--brand-charcoal)]/70 line-clamp-2 mb-2">
            {listing.description}
          </p>
          <div className="flex items-center gap-2 flex-wrap mb-2">
            <Badge
              variant="secondary"
              className="text-xs bg-[var(--brand-sage)] text-[var(--brand-charcoal)]"
            >
              {listing.condition}
            </Badge>
            <Badge
              variant="outline"
              className="text-xs border-[var(--brand-sage)] text-[var(--brand-charcoal)]"
            >
              {listing.category}
            </Badge>
          </div>
          <div className="flex items-center justify-between gap-2">
            <div className="flex flex-col">
              <span className="text-base font-heading font-bold text-[var(--brand-pine)]">
                ৳{listing.price.toLocaleString()}
              </span>
              <div className="flex items-center gap-1 text-[10px] text-[var(--brand-charcoal)]/60">
                <MapPin className="h-3 w-3" />
                <span className="truncate">{listing.location}</span>
              </div>
            </div>
            <Link href={`/listings/${listing.id}`} passHref>
              <Button
                size="sm"
                className="bg-[var(--brand-pine)] hover:bg-[var(--brand-pine)]/90 text-[var(--brand-ivory)] h-7 text-xs"
              >
                View
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
