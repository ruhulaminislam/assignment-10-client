"use client";

import { FormEvent, useTransition } from "react";
import { useRouter } from "next/navigation";
import { SearchIcon } from "lucide-react";

interface SearchListingsHeaderProps {
  search?: string;
}

export function SearchListingsHeader({ search }: SearchListingsHeaderProps): React.JSX.Element {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const handleSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const searchQuery = formData.get("search") as string;

    startTransition(() => {
      if (searchQuery.trim()) {
        router.push(`/listings?search=${encodeURIComponent(searchQuery)}`);
      } else {
        router.push("/listings");
      }
    });
  };

  return (
    <section className="bg-[var(--brand-sage)]/30 py-6 sm:py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-5">
          <h1
            className="text-2xl sm:text-3xl font-bold tracking-tight mb-1.5"
            style={{ fontFamily: "var(--font-heading)", color: "var(--brand-charcoal)" }}
          >
            Browse Listings
          </h1>
          <p className="text-sm sm:text-base text-[var(--brand-charcoal)]/70">
            Find pre-owned goods from verified sellers
          </p>
        </div>

        {/* Search Form */}
        <form onSubmit={handleSearch} className="max-w-2xl mx-auto">
          <div className="relative flex">
            <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-[var(--brand-charcoal)]/50" />
            <input
              type="search"
              name="search"
              defaultValue={search || ""}
              placeholder="Search listings by title or description..."
              disabled={isPending}
              className="w-full h-11 rounded-lg border border-[var(--brand-sage)] bg-white pl-11 pr-4 text-sm text-[var(--brand-charcoal)] placeholder:text-[var(--brand-charcoal)]/40 transition-colors duration-150 focus:outline-none focus:border-[var(--brand-pine)] focus:ring-2 focus:ring-[var(--brand-pine)]/20 disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={isPending}
              className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-2 bg-[var(--brand-pine)] text-[var(--brand-ivory)] rounded-md text-sm font-medium transition-colors duration-150 hover:bg-[var(--brand-pine)]/85 disabled:opacity-50"
            >
              {isPending ? "Searching..." : "Search"}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
