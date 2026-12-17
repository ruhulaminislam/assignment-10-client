"use client";

import { FormEvent, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ChevronDownIcon } from "lucide-react";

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
}

const CONDITIONS = ["new", "like-new", "used", "refurbished"];

export function ListingsFilters({ params }: ListingsFiltersProps): React.JSX.Element {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const handleFilterChange = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    const queryParams = new URLSearchParams();

    if (params.search) {
      queryParams.set("search", params.search);
    }

    const category = formData.get("category") as string;
    if (category) queryParams.set("category", category);

    const minPrice = formData.get("minPrice") as string;
    if (minPrice) queryParams.set("minPrice", minPrice);

    const maxPrice = formData.get("maxPrice") as string;
    if (maxPrice) queryParams.set("maxPrice", maxPrice);

    const condition = formData.get("condition") as string;
    if (condition) queryParams.set("condition", condition);

    const location = formData.get("location") as string;
    if (location) queryParams.set("location", location);

    queryParams.set("page", "1");

    startTransition(() => {
      router.push(`/listings?${queryParams.toString()}`);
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
    <div className="bg-white border border-[var(--brand-sage)] rounded-lg p-6">
      <form onSubmit={handleFilterChange} className="space-y-6">
        {/* Category Filter */}
        <div>
          <label
            htmlFor="category"
            className="block text-sm font-semibold text-[var(--brand-charcoal)] mb-3"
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
            {/* Categories will be populated from API in Phase 5 */}
            <option value="electronics">Electronics</option>
            <option value="furniture">Furniture</option>
            <option value="clothing">Clothing</option>
            <option value="books">Books</option>
          </select>
        </div>

        {/* Price Range */}
        <div>
          <label className="block text-sm font-semibold text-[var(--brand-charcoal)] mb-3">
            Price Range
          </label>
          <div className="space-y-3">
            <div>
              <label
                htmlFor="minPrice"
                className="text-xs text-[var(--brand-charcoal)]/60 mb-1 block"
              >
                Minimum
              </label>
              <input
                type="number"
                id="minPrice"
                name="minPrice"
                defaultValue={params.minPrice || ""}
                min="0"
                placeholder="Min price"
                disabled={isPending}
                className="w-full h-10 rounded-lg border border-[var(--brand-sage)] bg-white px-3 text-sm text-[var(--brand-charcoal)] placeholder:text-[var(--brand-charcoal)]/40 transition-colors duration-150 focus:outline-none focus:border-[var(--brand-pine)] focus:ring-2 focus:ring-[var(--brand-pine)]/20 disabled:opacity-50"
              />
            </div>
            <div>
              <label
                htmlFor="maxPrice"
                className="text-xs text-[var(--brand-charcoal)]/60 mb-1 block"
              >
                Maximum
              </label>
              <input
                type="number"
                id="maxPrice"
                name="maxPrice"
                defaultValue={params.maxPrice || ""}
                min="0"
                placeholder="Max price"
                disabled={isPending}
                className="w-full h-10 rounded-lg border border-[var(--brand-sage)] bg-white px-3 text-sm text-[var(--brand-charcoal)] placeholder:text-[var(--brand-charcoal)]/40 transition-colors duration-150 focus:outline-none focus:border-[var(--brand-pine)] focus:ring-2 focus:ring-[var(--brand-pine)]/20 disabled:opacity-50"
              />
            </div>
          </div>
        </div>

        {/* Condition Filter */}
        <div>
          <label className="block text-sm font-semibold text-[var(--brand-charcoal)] mb-3">
            Condition
          </label>
          <div className="space-y-2">
            {CONDITIONS.map((cond) => (
              <label key={cond} className="flex items-center cursor-pointer">
                <input
                  type="radio"
                  name="condition"
                  value={cond}
                  checked={params.condition === cond}
                  disabled={isPending}
                  className="h-4 w-4 rounded border-[var(--brand-sage)] text-[var(--brand-pine)] focus:ring-2 focus:ring-[var(--brand-pine)]/20 disabled:opacity-50"
                />
                <span className="ml-3 text-sm text-[var(--brand-charcoal)] capitalize">
                  {cond.replace("-", " ")}
                </span>
              </label>
            ))}
          </div>
        </div>

        {/* Location Filter */}
        <div>
          <label
            htmlFor="location"
            className="block text-sm font-semibold text-[var(--brand-charcoal)] mb-3"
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
        <div className="space-y-3 pt-4">
          <button
            type="submit"
            disabled={isPending}
            className="w-full px-4 py-2 bg-[var(--brand-pine)] text-[var(--brand-ivory)] rounded-lg text-sm font-semibold transition-colors duration-150 hover:bg-[var(--brand-pine)]/85 disabled:opacity-50"
          >
            {isPending ? "Applying..." : "Apply Filters"}
          </button>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleClearFilters}
              disabled={isPending}
              className="w-full px-4 py-2 border border-[var(--brand-sage)] text-[var(--brand-charcoal)] rounded-lg text-sm font-semibold transition-colors duration-150 hover:bg-[var(--brand-sage)]/30 disabled:opacity-50"
            >
              Clear Filters
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
