"use client";

import { useState } from "react";
import Image from "next/image";
import { UserIcon } from "lucide-react";
import type { PublicListingSeller } from "@/lib/api";

interface SellerInfoProps {
  seller: PublicListingSeller | null;
}

export function SellerInfo({ seller }: SellerInfoProps): React.JSX.Element {
  const [imageFailed, setImageFailed] = useState(false);

  if (!seller) {
    return (
      <section
        aria-labelledby="seller-info-heading"
        className="rounded-xl border border-[var(--brand-sage)] bg-white p-6 shadow-sm"
      >
        <h2
          id="seller-info-heading"
          className="text-xs font-semibold uppercase tracking-wider text-[var(--brand-charcoal)]/55"
        >
          Seller Information
        </h2>
        <p className="mt-3 text-sm text-[var(--brand-charcoal)]/65">
          Seller information is not available for this listing.
        </p>
      </section>
    );
  }

  const businessName = seller.businessName?.trim() || null;
  const businessDescription = seller.businessDescription?.trim() || null;
  const displayName = businessName ?? seller.name;
  const showSecondaryName = Boolean(businessName) && businessName !== seller.name;
  const showAvatar = Boolean(seller.profileImage) && !imageFailed;

  return (
    <section
      aria-labelledby="seller-info-heading"
      className="rounded-xl border border-[var(--brand-sage)] bg-white p-6 shadow-sm"
    >
      <h2
        id="seller-info-heading"
        className="text-xs font-semibold uppercase tracking-wider text-[var(--brand-charcoal)]/55"
      >
        Seller Information
      </h2>

      <div className="mt-4 flex items-center gap-4">
        <div className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[var(--brand-sage)] bg-[var(--brand-sage)]/70">
          {showAvatar ? (
            <Image
              src={seller.profileImage as string}
              alt={seller.name}
              fill
              sizes="56px"
              className="object-cover"
              onError={() => setImageFailed(true)}
            />
          ) : (
            <UserIcon
              className="h-6 w-6 text-[var(--brand-pine)]"
              aria-hidden="true"
            />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <p
            className="truncate text-base font-semibold text-[var(--brand-charcoal)]"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            {displayName}
          </p>
          {showSecondaryName ? (
            <p className="truncate text-sm text-[var(--brand-charcoal)]/65">
              {seller.name}
            </p>
          ) : null}
        </div>
      </div>

      {businessDescription ? (
        <p className="mt-4 border-t border-[var(--brand-sage)] pt-4 text-sm leading-relaxed text-[var(--brand-charcoal)]/70 whitespace-pre-line">
          {businessDescription}
        </p>
      ) : null}
    </section>
  );
}
