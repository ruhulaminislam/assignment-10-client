"use client";

import Link from "next/link";
import { ChevronLeftIcon } from "lucide-react";

interface CategoryHeaderProps {
  categoryId: string;
}

// Sample category data structure - will be replaced with real API data in Phase 5
// This is prepared for integration with GET /api/v1/categories/:id endpoint
interface Category {
  _id: string;
  name: string;
  description: string;
  image?: string;
  isActive: boolean;
}

export function CategoryHeader({ categoryId }: CategoryHeaderProps): React.JSX.Element {
  // In Phase 5, this will fetch from GET /api/v1/categories/:id
  // For now, we show a placeholder with the structure ready for integration

  return (
    <section className="bg-[var(--brand-sage)]/30 py-8 sm:py-12 lg:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 mb-6">
          <Link
            href="/listings"
            className="inline-flex items-center gap-1 text-sm text-[var(--brand-pine)] hover:text-[var(--brand-pine)]/80 transition-colors duration-150"
          >
            <ChevronLeftIcon className="h-4 w-4" />
            Browse All Listings
          </Link>
        </div>

        {/* Category Header Content */}
        <div className="max-w-4xl">
          <div className="mb-8">
            {/* Category Name */}
            <h1
              className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight mb-4"
              style={{ fontFamily: "var(--font-heading)", color: "var(--brand-charcoal)" }}
            >
              Category: {categoryId}
            </h1>

            {/* Category Description Area */}
            <div className="max-w-2xl">
              <p className="text-lg sm:text-xl text-[var(--brand-charcoal)]/80 leading-relaxed">
                Browse all listings in this category. Category details and listings will be populated
                when the Categories API is available in Phase 5.
              </p>
            </div>
          </div>

          {/* Category Meta Info (placeholder) */}
          <div className="flex flex-col sm:flex-row gap-6 pt-6 border-t border-[var(--brand-sage)]">
            <div className="flex flex-col">
              <span
                className="text-sm font-semibold text-[var(--brand-charcoal)]/60"
              >
                Category ID
              </span>
              <span
                className="text-lg font-semibold"
                style={{ color: "var(--brand-pine)" }}
              >
                {categoryId}
              </span>
            </div>
            <div className="flex flex-col">
              <span
                className="text-sm font-semibold text-[var(--brand-charcoal)]/60"
              >
                Status
              </span>
              <span
                className="text-lg font-semibold"
                style={{ color: "var(--brand-pine)" }}
              >
                Active
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
