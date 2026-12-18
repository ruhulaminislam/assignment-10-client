export default function CategoriesLoading(): React.JSX.Element {
  return (
    <main className="min-h-screen bg-[var(--brand-ivory)]">
      {/* Header Skeleton */}
      <section className="bg-[var(--brand-sage)]/30 py-8 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-4">
          <div className="h-9 w-2/3 max-w-sm animate-pulse rounded-lg bg-[var(--brand-sage)]" />
          <div className="h-5 w-full max-w-lg animate-pulse rounded-lg bg-[var(--brand-sage)]" />
        </div>
      </section>

      {/* Grid Skeleton */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-lg border border-[var(--brand-sage)] bg-white"
            >
              <div className="aspect-[4/3] w-full animate-pulse bg-[var(--brand-sage)]" />
              <div className="space-y-3 p-5">
                <div className="h-5 w-2/3 animate-pulse rounded bg-[var(--brand-sage)]" />
                <div className="h-4 w-full animate-pulse rounded bg-[var(--brand-sage)]" />
                <div className="h-4 w-1/2 animate-pulse rounded bg-[var(--brand-sage)]" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
