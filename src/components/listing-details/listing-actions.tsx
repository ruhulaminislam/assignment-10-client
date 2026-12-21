"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { HeartIcon, Loader2Icon, ShoppingBagIcon } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { addToWishlist, ProfileApiError } from "@/lib/api";

interface ListingActionsProps {
  listingId: string;
  sellerId: string | null;
}

interface SessionUser {
  id?: string;
  role?: string | null;
}

export function ListingActions({
  listingId,
  sellerId,
}: ListingActionsProps): React.JSX.Element {
  const router = useRouter();
  // Better Auth's hook inference resolves to never with the current plugin tuple.
  const { data: session, isPending } = authClient.useSession() as unknown as {
    data: { user?: SessionUser } | null;
    isPending: boolean;
  };

  const user = session?.user;
  const isOwnListing = Boolean(user?.id && sellerId && user.id === sellerId);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [isAddingToWishlist, setIsAddingToWishlist] = useState(false);

  function handleBuyNow(): void {
    if (isPending || isOwnListing) {
      return;
    }

    if (!user) {
      router.push("/login");
      return;
    }

    router.push(`/checkout?listingId=${encodeURIComponent(listingId)}`);
  }

  async function handleAddToWishlist(): Promise<void> {
    if (isPending || isAddingToWishlist) {
      return;
    }

    if (!user) {
      router.push("/login");
      return;
    }

    setIsAddingToWishlist(true);

    try {
      const tokenResponse = (await authClient.$fetch("/token", {
        method: "GET",
      })) as {
        data?: { token?: unknown } | null;
        error?: { status?: number; message?: string } | null;
      };

      const tokenValue = tokenResponse.data?.token;
      if (typeof tokenValue !== "string" || !tokenValue) {
        throw new Error("Your session has expired. Please sign in again.");
      }

      await addToWishlist(listingId, tokenValue);
      setIsWishlisted(true);
      toast.success("Added to your wishlist.");
    } catch (err) {
      if (err instanceof ProfileApiError && err.status === 409) {
        setIsWishlisted(true);
        toast.info("This listing is already in your wishlist.");
      } else {
        toast.error(
          err instanceof Error
            ? err.message
            : "Failed to add to wishlist. Please try again.",
        );
      }
    } finally {
      setIsAddingToWishlist(false);
    }
  }

  return (
    <div className="space-y-3">
      {isOwnListing ? (
        <div className="space-y-1.5">
          <button
            type="button"
            disabled
            aria-disabled="true"
            className="inline-flex h-12 w-full cursor-not-allowed items-center justify-center gap-2 rounded-lg bg-[var(--brand-pine)]/45 px-5 text-base font-semibold text-[var(--brand-ivory)] opacity-75"
          >
            <ShoppingBagIcon className="h-5 w-5" aria-hidden="true" />
            Buy Now
          </button>
          <p className="text-center text-xs text-[var(--brand-charcoal)]/65">
            You cannot purchase your own listing.
          </p>
        </div>
      ) : (
        <button
          type="button"
          onClick={handleBuyNow}
          disabled={isPending}
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[var(--brand-pine)] px-5 text-base font-semibold text-[var(--brand-ivory)] shadow-sm transition-all duration-150 hover:bg-[var(--brand-pine)]/90 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)] focus-visible:ring-offset-2 active:scale-[0.99] disabled:cursor-wait disabled:opacity-75"
        >
          <ShoppingBagIcon className="h-5 w-5" aria-hidden="true" />
          Buy Now
        </button>
      )}

      <button
        type="button"
        onClick={handleAddToWishlist}
        disabled={isPending || isAddingToWishlist}
        aria-pressed={isWishlisted}
        className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg border border-[var(--brand-pine)] bg-transparent px-5 text-sm font-semibold text-[var(--brand-pine)] transition-all duration-150 hover:bg-[var(--brand-pine)]/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)] focus-visible:ring-offset-2 active:scale-[0.99] disabled:cursor-wait disabled:opacity-75"
      >
        {isAddingToWishlist ? (
          <Loader2Icon className="h-5 w-5 animate-spin" aria-hidden="true" />
        ) : (
          <HeartIcon
            className={`h-5 w-5 ${isWishlisted ? "fill-red-500 text-red-500" : "text-red-500"}`}
            aria-hidden="true"
          />
        )}
        {isWishlisted ? "Added to Wishlist" : "Add to Wishlist"}
      </button>
    </div>
  );
}
