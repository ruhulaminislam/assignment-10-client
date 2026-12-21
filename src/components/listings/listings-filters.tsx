"use client";

import { FormEvent, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { PublicCategory } from "@/lib/api";

interface ListingsFiltersProps {
  params: {
    search?: string;
    category?: string;
    minPrice?: string;
    maxPrice?: string;
    condition?: string;
    location?: string;
    sort?: string;
    page?: string;
  };
  categories: PublicCategory[];
}

const CONDITIONS: { value: string; label: string }[] = [
  { value: "new", label: "New" },
  { value: "like-new", label: "Like New" },
  { value: "used", label: "Used" },
  { value: "refurbished", label: "Refurbished" },
];

export function ListingsFilters({ params, categories }: ListingsFiltersProps): React.JSX.Element {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  // Builds a `/listings` URL from the current filter state plus any overrides,
  // always resetting to page 1 so stale page numbers never survive a filter change.
  const buildFiltersUrl = (
    overrides: Partial<{
      category: string;
      minPrice: string;
      maxPrice: string;
      condition: string;
      location: string;
    }> = {},
  ): string => {
    const merged = {
      search: params.search,
      sort: params.sort,
      category: overrides.category ?? params.category,
      minPrice: overrides.minPrice ?? params.minPrice,
      maxPrice: overrides.maxPrice ?? params.maxPrice,
      condition: overrides.condition ?? params.condition,
      location: overrides.location ?? params.location,
    };

    const queryParams = new URLSearchParams();
    (Object.entries(merged) as [string, string | undefined][]).forEach(
      ([key, value]) => {
        if (value) {
          queryParams.set(key, value);
        }
      },
    );
    queryParams.set("page", "1");

    const queryString = queryParams.toString();
    return queryString ? `/listings?${queryString}` : "/listings?page=1";
  };

  const handleFilterChange = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    startTransition(() => {
      router.push(
        buildFiltersUrl({
          category: (formData.get("category") as string) || "",
          minPrice: (formData.get("minPrice") as string) || "",
          maxPrice: (formData.get("maxPrice") as string) || "",
          condition: (formData.get("condition") as string) || "",
          location: (formData.get("location") as string) || "",
        }),
      );
    });
  };

  const handleConditionChange = (condition: string) => {
    startTransition(() => {
      router.push(buildFiltersUrl({ condition }));
    });
  };

  const handleClearFilters = () => {
    startTransition(() => {
      if (params.search) {
        router.push(`/listings?search=${encodeURIComponent(params.search)}`);
      } else {
        router.push("/listings");
      }
    });
  };

  const hasActiveFilters = !!(
    params.category ||
    params.minPrice ||
    params.maxPrice ||
    params.condition ||
    params.location
  );

  return (
    <div className="bg-white border border-[var(--brand-sage)] rounded-xl p-5 shadow-sm">
      <div className="flex items-center justify-between pb-4 mb-5 border-b border-[var(--brand-sage)]/80">
        <h2
          className="text-base font-semibold text-[var(--brand-charcoal)]"
          style={{ fontFamily: "var(--font-heading)" }}
        >
          Filters
        </h2>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={handleClearFilters}
            disabled={isPending}
            className="text-xs font-medium text-[var(--brand-pine)] hover:text-[var(--brand-copper)] transition-colors duration-150 disabled:opacity-50"
          >
            Reset all
          </button>
        )}
      </div>

      <form onSubmit={handleFilterChange} className="space-y-5">
        {/* Category Filter */}
        <div className="pb-5 border-b border-[var(--brand-sage)]/60">
          <label
            htmlFor="category"
            className="block text-sm font-semibold text-[var(--brand-charcoal)] mb-2.5"
          >
            Category
          </label>
          <select
            id="category"
            name="category"
            defaultValue={params.category || ""}
            disabled={isPending}
            className="w-full h-10 rounded-lg border border-[var(--brand-sage)] bg-white px-3 text-sm text-[var(--brand-charcoal)] transition-colors duration-150 focus:outline-none focus:border-[var(--brand-pine)] focus:ring-2 focus:ring-[var(--brand-pine)]/20 disabled:opacity-50 appearance-none pr-8"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3e%3cpath fill='none' stroke='%23183D33' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M2 5l6 6 6-6'/%3e%3c/svg%3e")`,
              backgroundRepeat: "no-repeat",
              backgroundPosition: "right 0.5rem center",
              backgroundSize: "1.5em 1.5em",
              paddingRight: "2.5rem",
            }}
          >
            <option value="">All Categories</option>
            {categories.map((category) => (
              <option key={category._id} value={category._id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        {/* Price Range */}
        <div className="pb-5 border-b border-[var(--brand-sage)]/60">
          <label className="block text-sm font-semibold text-[var(--brand-charcoal)] mb-2.5">
            Price Range
          </label>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="minPrice"
                className="text-xs text-[var(--brand-charcoal)]/60 mb-1 block"
              >
                Min
              </label>
              <input
                type="number"
                id="minPrice"
                name="minPrice"
                defaultValue={params.minPrice || ""}
                min="0"
                placeholder="0"
                disabled={isPending}
                className="w-full h-10 rounded-lg border border-[var(--brand-sage)] bg-white px-3 text-sm text-[var(--brand-charcoal)] placeholder:text-[var(--brand-charcoal)]/40 transition-colors duration-150 focus:outline-none focus:border-[var(--brand-pine)] focus:ring-2 focus:ring-[var(--brand-pine)]/20 disabled:opacity-50"
              />
            </div>
            <div>
              <label
                htmlFor="maxPrice"
                className="text-xs text-[var(--brand-charcoal)]/60 mb-1 block"
              >
                Max
              </label>
              <input
                type="number"
                id="maxPrice"
                name="maxPrice"
                defaultValue={params.maxPrice || ""}
                min="0"
                placeholder="Any"
                disabled={isPending}
                className="w-full h-10 rounded-lg border border-[var(--brand-sage)] bg-white px-3 text-sm text-[var(--brand-charcoal)] placeholder:text-[var(--brand-charcoal)]/40 transition-colors duration-150 focus:outline-none focus:border-[var(--brand-pine)] focus:ring-2 focus:ring-[var(--brand-pine)]/20 disabled:opacity-50"
              />
            </div>
          </div>
        </div>

        {/* Condition Filter */}
        <div className="pb-5 border-b border-[var(--brand-sage)]/60">
          <span className="block text-sm font-semibold text-[var(--brand-charcoal)] mb-2.5">
            Condition
          </span>
          <div className="flex flex-col gap-2">
            {CONDITIONS.map((cond) => {
              const inputId = `condition-${cond.value}`;
              const isSelected = params.condition === cond.value;
              return (
                <label
                  key={cond.value}
                  htmlFor={inputId}
                  className={`flex items-center gap-2.5 cursor-pointer rounded-lg border px-3 h-10 transition-colors duration-150 ${
                    isSelected
                      ? "border-[var(--brand-pine)] bg-[var(--brand-sage)]/40"
                      : "border-[var(--brand-sage)] hover:bg-[var(--brand-sage)]/30"
                  } ${isPending ? "opacity-50 pointer-events-none" : ""}`}
                >
                  <input
                    type="radio"
                    id={inputId}
                    name="condition"
                    value={cond.value}
                    checked={isSelected}
                    onChange={() => handleConditionChange(cond.value)}
                    disabled={isPending}
                    className="h-4 w-4 shrink-0 accent-[var(--brand-pine)]"
                  />
                  <span className="text-sm text-[var(--brand-charcoal)] truncate">
                    {cond.label}
                  </span>
                </label>
              );
            })}
          </div>
        </div>

        {/* Location Filter */}
        <div>
          <label
            htmlFor="location"
            className="block text-sm font-semibold text-[var(--brand-charcoal)] mb-2.5"
          >
            Location
          </label>
          <input
            type="text"
            id="location"
            name="location"
            defaultValue={params.location || ""}
            placeholder="Enter location..."
            disabled={isPending}
            className="w-full h-10 rounded-lg border border-[var(--brand-sage)] bg-white px-3 text-sm text-[var(--brand-charcoal)] placeholder:text-[var(--brand-charcoal)]/40 transition-colors duration-150 focus:outline-none focus:border-[var(--brand-pine)] focus:ring-2 focus:ring-[var(--brand-pine)]/20 disabled:opacity-50"
          />
        </div>

        {/* Filter Actions */}
        <div className="flex gap-3 pt-1">
          <button
            type="submit"
            disabled={isPending}
            className="flex-1 px-4 py-2.5 bg-[var(--brand-pine)] text-[var(--brand-ivory)] rounded-lg text-sm font-semibold transition-colors duration-150 hover:bg-[var(--brand-pine)]/85 disabled:opacity-50"
          >
            {isPending ? "Applying..." : "Apply Filters"}
          </button>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleClearFilters}
              disabled={isPending}
              className="px-4 py-2.5 border border-[var(--brand-sage)] text-[var(--brand-charcoal)] rounded-lg text-sm font-semibold transition-colors duration-150 hover:bg-[var(--brand-sage)]/30 disabled:opacity-50"
            >
              Clear
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
