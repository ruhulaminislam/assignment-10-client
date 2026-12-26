import { Skeleton } from "@/components/ui/skeleton";

const SKELETON_CARD_COUNT = 9;
const SKELETON_PAGE_COUNT = 3;
const FILTER_CONDITION_COUNT = 4;

function SearchHeaderSkeleton(): React.JSX.Element {
  return (
    <div className="w-full max-w-3xl mx-auto" aria-hidden="true">
      <div className="relative flex items-center">
        <div className="flex h-[72px] w-full items-center rounded-xl border border-[var(--brand-sage)] bg-white pl-13 pr-28 shadow-sm sm:pr-36">
          <Skeleton className="h-4 w-1/3 max-w-xs bg-[var(--brand-sage)] sm:h-5" />
        </div>
        <Skeleton className="pointer-events-none absolute left-5 h-5 w-5 rounded-full bg-[var(--brand-sage)] sm:h-6 sm:w-6" />
        <Skeleton className="absolute right-3 top-1/2 h-12 w-24 -translate-y-1/2 rounded-lg bg-[var(--brand-sage)] sm:w-28" />
      </div>
    </div>
  );
}

function SortBarSkeleton(): React.JSX.Element {
  return (
    <div
      className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 py-4 sm:py-5 border-b border-[var(--brand-sage)]/80"
      aria-hidden="true"
    >
      <Skeleton className="h-5 w-full max-w-[280px] bg-[var(--brand-sage)]" />
      <div className="flex items-center gap-3 self-end sm:self-auto">
        <Skeleton className="h-5 w-14 bg-[var(--brand-sage)]" />
        <Skeleton className="h-10 w-[180px] rounded-lg bg-[var(--brand-sage)]" />
      </div>
    </div>
  );
}

function ListingsFiltersSkeleton(): React.JSX.Element {
  return (
    <div
      className="bg-white border border-[var(--brand-sage)] rounded-xl p-5 shadow-sm"
      aria-hidden="true"
    >
      <div className="flex items-center justify-between pb-4 mb-5 border-b border-[var(--brand-sage)]/80">
        <Skeleton className="h-5 w-20 bg-[var(--brand-sage)]" />
      </div>

      <div className="space-y-5">
        {/* Category Filter Skeleton */}
        <div className="pb-5 border-b border-[var(--brand-sage)]/60">
          <Skeleton className="mb-2.5 h-4 w-20 bg-[var(--brand-sage)]" />
          <Skeleton className="h-10 w-full rounded-lg bg-[var(--brand-sage)]" />
        </div>

        {/* Price Range Skeleton */}
        <div className="pb-5 border-b border-[var(--brand-sage)]/60">
          <Skeleton className="mb-2.5 h-4 w-24 bg-[var(--brand-sage)]" />
          <div className="grid grid-cols-2 gap-3">
            {Array.from({ length: 2 }).map((_, index) => (
              <div key={index}>
                <Skeleton className="mb-1 h-3 w-8 bg-[var(--brand-sage)]" />
                <Skeleton className="h-10 w-full rounded-lg bg-[var(--brand-sage)]" />
              </div>
            ))}
          </div>
        </div>

        {/* Condition Filter Skeleton */}
        <div className="pb-5 border-b border-[var(--brand-sage)]/60">
          <Skeleton className="mb-2.5 h-4 w-20 bg-[var(--brand-sage)]" />
          <div className="flex flex-col gap-2">
            {Array.from({ length: FILTER_CONDITION_COUNT }).map((_, index) => (
              <div
                key={index}
                className="flex h-10 items-center gap-2.5 rounded-lg border border-[var(--brand-sage)] px-3"
              >
                <Skeleton className="h-4 w-4 shrink-0 rounded-full bg-[var(--brand-sage)]" />
                <Skeleton className="h-4 w-20 bg-[var(--brand-sage)]" />
              </div>
            ))}
          </div>
        </div>

        {/* Location Filter Skeleton */}
        <div>
          <Skeleton className="mb-2.5 h-4 w-16 bg-[var(--brand-sage)]" />
          <Skeleton className="h-10 w-full rounded-lg bg-[var(--brand-sage)]" />
        </div>

        {/* Filter Actions Skeleton */}
        <div className="flex gap-3 pt-1">
          <Skeleton className="h-10 flex-1 rounded-lg bg-[var(--brand-sage)]" />
        </div>
      </div>
    </div>
  );
}

function ListingCardSkeleton(): React.JSX.Element {
  return (
    <div
      className="flex h-full flex-col overflow-hidden rounded-xl border border-[var(--brand-sage)] bg-white shadow-sm"
      aria-hidden="true"
    >
      {/* Listing Image Skeleton */}
      <div className="relative aspect-[4/3] w-full overflow-hidden">
        <Skeleton className="h-full w-full rounded-none bg-[var(--brand-sage)]" />
        <Skeleton className="absolute top-3 right-3 h-[26px] w-16 rounded-md border border-[var(--brand-sage)] bg-[var(--brand-ivory)]" />
      </div>

      {/* Listing Content Skeleton */}
      <div className="flex flex-1 flex-col gap-2.5 p-5">
        <div className="space-y-1">
          <Skeleton className="h-5 w-11/12 bg-[var(--brand-sage)]" />
          <Skeleton className="h-5 w-2/3 bg-[var(--brand-sage)]" />
        </div>

        <div className="space-y-1.5">
          <Skeleton className="h-4 w-full bg-[var(--brand-sage)]" />
          <Skeleton className="h-4 w-4/5 bg-[var(--brand-sage)]" />
        </div>

        <div className="mt-1 flex items-end justify-between gap-3">
          <Skeleton className="h-7 w-28 bg-[var(--brand-sage)]" />
          <Skeleton className="mb-0.5 h-6 w-20 rounded-full bg-[var(--brand-sage)]" />
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <Skeleton className="h-3.5 w-24 bg-[var(--brand-sage)]" />
          <Skeleton className="h-3.5 w-16 bg-[var(--brand-sage)]" />
        </div>

        <div className="mt-auto flex items-center justify-between border-t border-[var(--brand-sage)] pt-3">
          <Skeleton className="h-4 w-24 bg-[var(--brand-sage)]" />
          <Skeleton className="h-8 w-8 rounded-full bg-[var(--brand-sage)]" />
        </div>
      </div>
    </div>
  );
}

function PaginationSkeleton(): React.JSX.Element {
  return (
    <div
      className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      aria-hidden="true"
    >
      <Skeleton className="h-5 w-28 bg-[var(--brand-sage)]" />

      <div className="flex items-center gap-2">
        <Skeleton className="h-10 w-10 rounded-lg border border-[var(--brand-sage)] bg-white" />
        <div className="flex items-center gap-1 px-2">
          {Array.from({ length: SKELETON_PAGE_COUNT }).map((_, index) => (
            <Skeleton
              key={index}
              className={`h-10 w-10 rounded-lg ${
                index === 0
                  ? "bg-[var(--brand-sage)]"
                  : "border border-[var(--brand-sage)] bg-white"
              }`}
            />
          ))}
        </div>
        <Skeleton className="h-10 w-10 rounded-lg border border-[var(--brand-sage)] bg-white" />
      </div>
    </div>
  );
}

export default function ListingsLoading(): React.JSX.Element {
  return (
    <main
      className="min-h-screen bg-[var(--brand-ivory)]"
      aria-busy="true"
      aria-label="Loading listings"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-10 sm:pb-14">
        <SearchHeaderSkeleton />

        <SortBarSkeleton />

        {/* Filter Sidebar & Product Grid Skeleton */}
        <div className="mt-6 flex flex-col lg:flex-row lg:items-start gap-6 lg:gap-7">
          <aside className="w-full lg:w-60 xl:w-64 lg:shrink-0 lg:sticky lg:top-20 lg:self-start">
            <ListingsFiltersSkeleton />
          </aside>

          <div className="flex-1 min-w-0">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-5 sm:gap-6 mb-8">
              {Array.from({ length: SKELETON_CARD_COUNT }).map((_, index) => (
                <ListingCardSkeleton key={index} />
              ))}
            </div>

            <PaginationSkeleton />
          </div>
        </div>
      </div>
    </main>
  );
}
