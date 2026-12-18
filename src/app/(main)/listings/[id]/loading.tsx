export default function ListingDetailsLoading(): React.JSX.Element {
  return (
    <main
      className="min-h-screen bg-[var(--brand-ivory)]"
      aria-busy="true"
      aria-label="Loading listing details"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-5 sm:pt-6">
        <div className="h-4 w-64 max-w-full animate-pulse rounded bg-[var(--brand-sage)]" />
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-10">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-x-10 lg:gap-y-8">
          {/* Gallery Skeleton */}
          <div className="space-y-4 lg:col-span-7 lg:col-start-1 lg:row-start-1">
            <div className="aspect-[4/3] w-full animate-pulse rounded-xl bg-[var(--brand-sage)]" />
            <div className="flex gap-3">
              {Array.from({ length: 4 }).map((_, index) => (
                <div
                  key={index}
                  className="h-20 w-20 sm:h-24 sm:w-24 shrink-0 animate-pulse rounded-lg bg-[var(--brand-sage)]"
                />
              ))}
            </div>
          </div>

          {/* Summary Skeleton */}
          <div className="rounded-xl border border-[var(--brand-sage)] bg-white p-6 sm:p-7 shadow-sm lg:col-span-5 lg:col-start-8 lg:row-start-1">
            <div className="space-y-5">
              <div className="flex flex-wrap gap-2">
                <div className="h-6 w-20 animate-pulse rounded-full bg-[var(--brand-sage)]" />
                <div className="h-6 w-24 animate-pulse rounded-full bg-[var(--brand-sage)]" />
              </div>
              <div className="space-y-2.5">
                <div className="h-7 w-full animate-pulse rounded bg-[var(--brand-sage)]" />
                <div className="h-7 w-3/4 animate-pulse rounded bg-[var(--brand-sage)]" />
              </div>
              <div className="space-y-2">
                <div className="h-3 w-12 animate-pulse rounded bg-[var(--brand-sage)]" />
                <div className="h-9 w-36 animate-pulse rounded bg-[var(--brand-sage)]" />
              </div>
              <div className="h-16 w-full animate-pulse rounded-lg bg-[var(--brand-sage)]" />
              <div className="space-y-3 border-t border-[var(--brand-sage)] pt-5">
                <div className="h-12 w-full animate-pulse rounded-lg bg-[var(--brand-sage)]" />
                <div className="h-12 w-full animate-pulse rounded-lg bg-[var(--brand-sage)]" />
              </div>
            </div>
          </div>

          {/* Description Skeleton */}
          <div className="rounded-xl border border-[var(--brand-sage)] bg-white p-6 sm:p-8 shadow-sm lg:col-span-7 lg:col-start-1 lg:row-start-2">
            <div className="h-6 w-36 animate-pulse rounded bg-[var(--brand-sage)]" />
            <div className="mt-4 space-y-2.5">
              <div className="h-4 w-full animate-pulse rounded bg-[var(--brand-sage)]" />
              <div className="h-4 w-full animate-pulse rounded bg-[var(--brand-sage)]" />
              <div className="h-4 w-2/3 animate-pulse rounded bg-[var(--brand-sage)]" />
            </div>
          </div>

          {/* Seller Skeleton */}
          <div className="rounded-xl border border-[var(--brand-sage)] bg-white p-6 shadow-sm lg:col-span-5 lg:col-start-8 lg:row-start-2">
            <div className="h-3 w-32 animate-pulse rounded bg-[var(--brand-sage)]" />
            <div className="mt-4 flex items-center gap-4">
              <div className="h-14 w-14 shrink-0 animate-pulse rounded-full bg-[var(--brand-sage)]" />
              <div className="flex-1 space-y-2">
                <div className="h-5 w-1/2 animate-pulse rounded bg-[var(--brand-sage)]" />
                <div className="h-4 w-1/3 animate-pulse rounded bg-[var(--brand-sage)]" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
