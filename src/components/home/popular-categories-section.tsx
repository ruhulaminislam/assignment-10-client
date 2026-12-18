"use client";

import Link from "next/link";
import Image from "next/image";
import { m, LazyMotion, domAnimation } from "motion/react";
import { ArrowRightIcon, PackageIcon } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import type { PopularCategory } from "@/lib/api";

/**
 * Popular Categories Section for Home Page
 * 
 * Displays top 5 popular categories in a 4+1 layout:
 * - Desktop: 4 cards in first row, 1 centered card in second row
 * - Tablet: Adaptive grid layout
 * - Mobile: Responsive grid
 * 
 * Card design: Image at top, information panel below (no text overlay on image)
 * Uses real API data from GET /api/v1/categories/popular
 * Shows categories sorted by approved listing count
 */

interface PopularCategoriesSectionProps {
  categories: PopularCategory[];
  isLoading?: boolean;
}

interface CategoryCardProps {
  category: PopularCategory;
  index: number;
}

function CategoryCard({ category, index }: CategoryCardProps): React.JSX.Element {
  return (
    <m.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 * index }}
      viewport={{ once: true }}
      className="h-full"
    >
      <Link
        href={`/categories/${category._id}`}
        className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-[var(--brand-sage)] bg-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-[var(--brand-pine)]/50 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)]"
      >
        {/* Category Image - Clean, no text overlay */}
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--brand-sage)]">
          <Image
            src={category.image}
            alt={category.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
            className="object-cover transition-transform duration-300 ease-out group-hover:scale-105"
          />
        </div>

        {/* Category Information Panel - Separated from image */}
        <div className="flex items-center justify-between gap-3 bg-[var(--brand-ivory)] p-4 sm:p-5">
          <div className="flex-1 min-w-0">
            <h3
              className="text-base sm:text-lg font-semibold text-[var(--brand-charcoal)] group-hover:text-[var(--brand-pine)] transition-colors duration-150 truncate"
              style={{ fontFamily: "var(--font-heading)" }}
            >
              {category.name}
            </h3>
            <p className="text-xs sm:text-sm text-[var(--brand-charcoal)]/60 mt-0.5">
              {category.listingCount} {category.listingCount === 1 ? 'Listing' : 'Listings'}
            </p>
          </div>
          
          {/* Circular Arrow Icon */}
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--brand-pine)] text-[var(--brand-ivory)] transition-all duration-200 group-hover:bg-[var(--brand-copper)] group-hover:translate-x-1"
            aria-hidden="true"
          >
            <ArrowRightIcon className="h-5 w-5" />
          </div>
        </div>
      </Link>
    </m.div>
  );
}

function LoadingSkeleton(): React.JSX.Element {
  return (
    <div>
      {/* First row - 4 cards */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-4 sm:mb-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="flex flex-col rounded-xl border border-[var(--brand-sage)] overflow-hidden bg-white">
            <Skeleton className="aspect-[4/3] w-full" />
            <div className="bg-[var(--brand-ivory)] p-4 sm:p-5">
              <Skeleton className="h-5 w-24 mb-2" />
              <Skeleton className="h-4 w-16" />
            </div>
          </div>
        ))}
      </div>
      
      {/* Second row - 1 centered card */}
      <div className="flex justify-center">
        <div className="w-full sm:w-1/2 lg:w-1/4">
          <div className="flex flex-col rounded-xl border border-[var(--brand-sage)] overflow-hidden bg-white">
            <Skeleton className="aspect-[4/3] w-full" />
            <div className="bg-[var(--brand-ivory)] p-4 sm:p-5">
              <Skeleton className="h-5 w-24 mb-2" />
              <Skeleton className="h-4 w-16" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function EmptyState(): React.JSX.Element {
  return (
    <div className="text-center py-12 px-4">
      <div
        className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center"
        style={{ backgroundColor: "var(--brand-sage)" }}
      >
        <PackageIcon className="h-8 w-8 text-[var(--brand-pine)]" />
      </div>
      <h3
        className="text-lg font-semibold mb-2"
        style={{ color: "var(--brand-charcoal)" }}
      >
        No Categories Available
      </h3>
      <p className="text-sm text-[var(--brand-charcoal)]/70 max-w-md mx-auto mb-6">
        Categories will appear here as they become available. Check back soon!
      </p>
      <Link href="/listings">
        <Button
          variant="outline"
          className="border-[var(--brand-pine)] text-[var(--brand-pine)] hover:bg-[var(--brand-pine)] hover:text-[var(--brand-ivory)]"
        >
          Browse All Listings
        </Button>
      </Link>
    </div>
  );
}

export function PopularCategoriesSection({
  categories,
  isLoading = false,
}: PopularCategoriesSectionProps): React.JSX.Element {
  // Limit to maximum 5 categories (4+1 layout)
  const displayCategories = categories.slice(0, 5);
  const firstRowCategories = displayCategories.slice(0, 4);
  const secondRowCategory = displayCategories[4];
  const hasCategories = displayCategories.length > 0;

  return (
    <LazyMotion features={domAnimation}>
      <section className="py-16 sm:py-20 bg-[var(--brand-ivory)]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Section Header */}
          <div className="text-center mb-12">
            <m.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              viewport={{ once: true }}
              className="text-3xl sm:text-4xl font-bold mb-4"
              style={{
                fontFamily: "var(--font-heading)",
                color: "var(--brand-charcoal)",
              }}
            >
              Popular Categories
            </m.h2>
            <m.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              viewport={{ once: true }}
              className="text-[var(--brand-charcoal)]/70 max-w-2xl mx-auto"
            >
              Explore quality pre-owned items across our most popular categories.
            </m.p>
          </div>

          {/* Category Grid */}
          {isLoading ? (
            <LoadingSkeleton />
          ) : !hasCategories ? (
            <EmptyState />
          ) : (
            <div>
              {/* First Row - 4 Cards */}
              {firstRowCategories.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-4 sm:mb-6">
                  {firstRowCategories.map((category, index) => (
                    <CategoryCard key={category._id} category={category} index={index} />
                  ))}
                </div>
              )}

              {/* Second Row - 1 Centered Card */}
              {secondRowCategory && (
                <div className="flex justify-center">
                  <div className="w-full sm:w-1/2 lg:w-1/4">
                    <CategoryCard category={secondRowCategory} index={4} />
                  </div>
                </div>
              )}

              {/* View All Categories Link */}
              <div className="mt-10 text-center">
                <Link href="/categories">
                  <Button
                    variant="outline"
                    className="border-[var(--brand-pine)] text-[var(--brand-pine)] hover:bg-[var(--brand-pine)] hover:text-[var(--brand-ivory)] transition-colors duration-150"
                  >
                    View All Categories
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>
    </LazyMotion>
  );
}
