"use client";

import * as React from "react";
import Link from "next/link";
import { ChevronDownIcon, GridIcon } from "lucide-react";
import { cn } from "@/lib/utils";

// Temporary category data - will be replaced with real API data in Phase 3
// Structure prepared for GET /api/v1/categories API integration
interface Category {
  _id: string;
  name: string;
  description?: string;
}

const TEMP_CATEGORIES: Category[] = [
  { _id: "electronics", name: "Electronics", description: "Gadgets and devices" },
  { _id: "furniture", name: "Furniture", description: "Home and office furniture" },
  { _id: "clothing", name: "Clothing", description: "Apparel and accessories" },
  { _id: "books", name: "Books", description: "Books and reading materials" },
];

export function CategoriesDropdown(): React.JSX.Element {
  const [isOpen, setIsOpen] = React.useState<boolean>(false);
  const dropdownRef = React.useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent): void {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  // Handle keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>): void => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setIsOpen(!isOpen);
    } else if (e.key === "Escape") {
      setIsOpen(false);
    }
  };

  return (
    <div ref={dropdownRef} className="relative">
      {/* Dropdown Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        onKeyDown={handleKeyDown}
        aria-expanded={isOpen}
        aria-haspopup="true"
        className={cn(
          "px-3 py-1.5 rounded-md text-sm font-medium transition-colors duration-150",
          "text-[var(--brand-charcoal)] hover:bg-[var(--brand-sage)] hover:text-[var(--brand-pine)]",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)]",
          "inline-flex items-center gap-1",
          isOpen && "bg-[var(--brand-sage)] text-[var(--brand-pine)]"
        )}
      >
        Categories
        <ChevronDownIcon
          className={cn(
            "h-4 w-4 transition-transform duration-200",
            isOpen && "rotate-180"
          )}
          aria-hidden="true"
        />
      </button>

      {/* Mega Dropdown Menu */}
      {isOpen && (
        <div
          className="absolute left-0 top-full mt-2 w-80 rounded-lg border border-[var(--brand-sage)] bg-white shadow-lg z-50"
          role="menu"
          aria-orientation="vertical"
        >
          {/* Header */}
          <div className="px-6 py-4 border-b border-[var(--brand-sage)]">
            <div className="flex items-center gap-2 mb-1">
              <GridIcon className="h-4 w-4 text-[var(--brand-pine)]" />
              <h3
                className="text-sm font-semibold"
                style={{ color: "var(--brand-charcoal)" }}
              >
                Categories
              </h3>
            </div>
            <p
              className="text-xs"
              style={{ color: "var(--brand-charcoal)" }}
            >
              Browse our marketplace by category
            </p>
          </div>

          {/* Category Grid */}
          <div className="px-6 py-4 space-y-2">
            {TEMP_CATEGORIES.map((category) => (
              <Link
                key={category._id}
                href={`/categories/${category._id}`}
                onClick={() => setIsOpen(false)}
                className="flex flex-col px-3 py-3 rounded-lg transition-colors duration-150 hover:bg-[var(--brand-sage)] group"
                role="menuitem"
              >
                <span
                  className="text-sm font-medium group-hover:text-[var(--brand-pine)]"
                  style={{ color: "var(--brand-charcoal)" }}
                >
                  {category.name}
                </span>
                {category.description && (
                  <span className="text-xs text-[var(--brand-charcoal)]/60 group-hover:text-[var(--brand-charcoal)]/80">
                    {category.description}
                  </span>
                )}
              </Link>
            ))}
          </div>

          {/* Footer */}
          <div className="px-6 py-3 border-t border-[var(--brand-sage)] bg-[var(--brand-ivory)]/50">
            <Link
              href="/listings"
              onClick={() => setIsOpen(false)}
              className="text-xs font-medium text-[var(--brand-pine)] hover:text-[var(--brand-pine)]/80 transition-colors duration-150"
            >
              View All Listings →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
