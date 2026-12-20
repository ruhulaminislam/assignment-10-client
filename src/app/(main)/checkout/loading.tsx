export default function CheckoutLoading(): React.JSX.Element {
  return (
    <main
      className="min-h-screen bg-[var(--brand-ivory)]"
      aria-busy="true"
      aria-label="Loading checkout"
    >
      <div className="mx-auto max-w-7xl px-4 pt-5 sm:px-6 sm:pt-6 lg:px-8">
        <div className="h-4 w-56 max-w-full animate-pulse rounded bg-[var(--brand-sage)]" />
      </div>

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
        <div className="mb-8 flex flex-col gap-5 border-b border-[var(--brand-sage)] pb-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-3">
            <div className="h-3.5 w-32 animate-pulse rounded bg-[var(--brand-sage)]" />
            <div className="h-9 w-48 animate-pulse rounded bg-[var(--brand-sage)]" />
            <div className="h-4 w-80 max-w-full animate-pulse rounded bg-[var(--brand-sage)]" />
          </div>
          <div className="flex flex-wrap gap-2">
            <div className="h-8 w-32 animate-pulse rounded-full bg-[var(--brand-sage)]" />
            <div className="h-8 w-32 animate-pulse rounded-full bg-[var(--brand-sage)]" />
            <div className="h-8 w-28 animate-pulse rounded-full bg-[var(--brand-sage)]" />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start lg:gap-8 xl:gap-10">
          <div className="rounded-xl border border-[var(--brand-sage)] bg-white p-6 shadow-sm sm:p-8 lg:col-span-7">
            <div className="space-y-5">
              <div className="h-6 w-48 animate-pulse rounded bg-[var(--brand-sage)]" />
              <div className="h-4 w-72 max-w-full animate-pulse rounded bg-[var(--brand-sage)]" />
              <div className="h-11 w-full animate-pulse rounded-lg bg-[var(--brand-sage)]" />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="h-11 w-full animate-pulse rounded-lg bg-[var(--brand-sage)]" />
                <div className="h-11 w-full animate-pulse rounded-lg bg-[var(--brand-sage)]" />
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[var(--brand-sage)] bg-white p-6 shadow-sm sm:p-7 lg:col-span-5">
            <div className="space-y-5">
              <div className="h-6 w-36 animate-pulse rounded bg-[var(--brand-sage)]" />
              <div className="h-24 w-full animate-pulse rounded-lg bg-[var(--brand-sage)]" />
              <div className="space-y-3 border-t border-[var(--brand-sage)] pt-4">
                <div className="h-4 w-full animate-pulse rounded bg-[var(--brand-sage)]" />
                <div className="h-4 w-full animate-pulse rounded bg-[var(--brand-sage)]" />
                <div className="h-7 w-full animate-pulse rounded bg-[var(--brand-sage)]" />
              </div>
              <div className="h-12 w-full animate-pulse rounded-lg bg-[var(--brand-sage)]" />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
