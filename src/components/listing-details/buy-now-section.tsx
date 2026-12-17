"use client";

import { useState } from "react";
import { ShoppingCartIcon, AlertCircle } from "lucide-react";

interface BuyNowSectionProps {
  listingId: string;
}

export function BuyNowSection({ listingId }: BuyNowSectionProps): React.JSX.Element {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div className="bg-white border border-[var(--brand-sage)] rounded-lg p-6 space-y-4">
      {/* Primary CTA - Buy Now */}
      <button
        className="w-full h-12 rounded-lg bg-[var(--brand-pine)] text-[var(--brand-ivory)] font-semibold text-base flex items-center justify-center gap-2 hover:bg-[var(--brand-pine)]/90 transition-all duration-150 shadow-md hover:shadow-lg"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        disabled
        title="Buy Now - Available in Phase 5"
      >
        <ShoppingCartIcon className="h-5 w-5" />
        <span>Buy Now</span>
      </button>

      {/* Secondary CTA - Contact Seller */}
      <button
        className="w-full h-10 rounded-lg border border-[var(--brand-pine)] text-[var(--brand-pine)] font-medium text-sm hover:bg-[var(--brand-pine)]/5 transition-colors duration-150"
        disabled
        title="Contact Seller - Available in Phase 5"
      >
        Contact Seller
      </button>

      {/* Info Section */}
      <div className="space-y-3 bg-[var(--brand-sage)] border border-[var(--brand-sage)] rounded-lg p-4">
        <div className="flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-[var(--brand-pine)] flex-shrink-0 mt-0.5" />
          <div className="space-y-2">
            <p className="text-sm font-medium text-[var(--brand-charcoal)]">Secure Purchase</p>
            <p className="text-xs text-[var(--brand-charcoal)]/70">
              Payment will be processed securely through our payment gateway in Phase 5. Your
              transaction and personal information are protected.
            </p>
          </div>
        </div>
      </div>

      {/* Protection Info */}
      <div className="space-y-2 text-xs">
        <p className="text-[var(--brand-charcoal)]/70">
          ✓ Verified seller with community ratings
        </p>
        <p className="text-[var(--brand-charcoal)]/70">✓ Secure payment processing</p>
        <p className="text-[var(--brand-charcoal)]/70">✓ Buyer protection guarantee</p>
      </div>

      {/* API Integration Note */}
      <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
        <p className="text-xs text-amber-700">
          🔄 Buy Now and Contact Seller features are disabled. They will be fully functional with
          payment integration in Phase 5.
        </p>
      </div>
    </div>
  );
}
