import { HeartIcon, ShoppingBagIcon } from "lucide-react";

export function ListingActions(): React.JSX.Element {
  // UI-only actions: intentionally non-functional until later phases.
  return (
    <div className="space-y-3">
      <button
        type="button"
        className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[var(--brand-pine)] px-5 text-base font-semibold text-[var(--brand-ivory)] shadow-sm transition-all duration-150 hover:bg-[var(--brand-pine)]/90 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)] focus-visible:ring-offset-2 active:scale-[0.99]"
      >
        <ShoppingBagIcon className="h-5 w-5" aria-hidden="true" />
        Buy Now
      </button>

      <button
        type="button"
        className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg border border-[var(--brand-pine)] bg-transparent px-5 text-sm font-semibold text-[var(--brand-pine)] transition-all duration-150 hover:bg-[var(--brand-pine)]/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)] focus-visible:ring-offset-2 active:scale-[0.99]"
      >
        <HeartIcon className="h-5 w-5" aria-hidden="true" />
        Add to Wishlist
      </button>
    </div>
  );
}
