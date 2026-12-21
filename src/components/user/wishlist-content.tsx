"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  AlertTriangleIcon,
  EyeIcon,
  HeartIcon,
  Loader2Icon,
  MapPinIcon,
  RotateCcwIcon,
  Trash2Icon,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import {
  getWishlist,
  removeFromWishlist,
  type WishlistListingItem,
} from "@/lib/api";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const CONDITION_LABELS: Record<string, string> = {
  new: "New",
  "like-new": "Like New",
  used: "Used",
  refurbished: "Refurbished",
};

const SKELETON_ROWS = 5;

function formatAmount(amount: number): string {
  return `৳${amount.toLocaleString("en-BD")}`;
}

function WishlistTableSkeleton(): React.JSX.Element {
  return (
    <div
      className="overflow-hidden rounded-xl border border-[var(--brand-sage)] bg-white shadow-sm"
      aria-busy="true"
      aria-label="Loading your wishlist"
    >
      <Table>
        <TableHeader>
          <TableRow className="bg-[var(--brand-sage)]/30 hover:bg-[var(--brand-sage)]/30">
            <TableHead className="h-11 px-4 font-semibold text-[var(--brand-charcoal)]">
              Product
            </TableHead>
            <TableHead className="hidden h-11 px-4 font-semibold text-[var(--brand-charcoal)] md:table-cell">
              Category
            </TableHead>
            <TableHead className="h-11 px-4 text-right font-semibold text-[var(--brand-charcoal)]">
              Price
            </TableHead>
            <TableHead className="hidden h-11 px-4 text-center font-semibold text-[var(--brand-charcoal)] sm:table-cell">
              Condition
            </TableHead>
            <TableHead className="hidden h-11 px-4 font-semibold text-[var(--brand-charcoal)] lg:table-cell">
              Location
            </TableHead>
            <TableHead className="h-11 px-4 text-right font-semibold text-[var(--brand-charcoal)]">
              Actions
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {Array.from({ length: SKELETON_ROWS }).map((_, index) => (
            <TableRow
              key={index}
              className="border-[var(--brand-sage)] hover:bg-transparent"
            >
              <TableCell className="px-4 py-3.5">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 shrink-0 animate-pulse rounded-lg bg-[var(--brand-sage)]" />
                  <div className="h-4 w-40 max-w-full animate-pulse rounded bg-[var(--brand-sage)]" />
                </div>
              </TableCell>
              <TableCell className="hidden px-4 py-3.5 md:table-cell">
                <div className="h-4 w-24 animate-pulse rounded bg-[var(--brand-sage)]" />
              </TableCell>
              <TableCell className="px-4 py-3.5">
                <div className="ml-auto h-4 w-16 animate-pulse rounded bg-[var(--brand-sage)]" />
              </TableCell>
              <TableCell className="hidden px-4 py-3.5 sm:table-cell">
                <div className="mx-auto h-6 w-20 animate-pulse rounded-full bg-[var(--brand-sage)]" />
              </TableCell>
              <TableCell className="hidden px-4 py-3.5 lg:table-cell">
                <div className="h-4 w-24 animate-pulse rounded bg-[var(--brand-sage)]" />
              </TableCell>
              <TableCell className="px-4 py-3.5">
                <div className="ml-auto h-8 w-24 animate-pulse rounded-lg bg-[var(--brand-sage)]" />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

export function WishlistContent(): React.JSX.Element {
  const [items, setItems] = useState<WishlistListingItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);
  const [itemToDelete, setItemToDelete] =
    useState<WishlistListingItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function fetchWishlist() {
      setIsLoading(true);
      setError(null);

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

        const data = await getWishlist(tokenValue);

        if (!cancelled) {
          setItems(data);
          setIsLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          const message =
            err instanceof Error
              ? err.message
              : "Failed to load your wishlist. Please try again.";
          setError(message);
          setItems(null);
          setIsLoading(false);
        }
      }
    }

    fetchWishlist();

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const handleRetry = () => {
    setReloadKey((current) => current + 1);
  };

  async function handleConfirmDelete(): Promise<void> {
    if (!itemToDelete || isDeleting) {
      return;
    }

    setIsDeleting(true);
    setDeletingId(itemToDelete._id);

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

      await removeFromWishlist(itemToDelete._id, tokenValue);

      setItems((current) =>
        current ? current.filter((item) => item._id !== itemToDelete._id) : current,
      );
      toast.success("Removed from your wishlist.");
      setItemToDelete(null);
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Failed to remove from wishlist. Please try again.",
      );
    } finally {
      setIsDeleting(false);
      setDeletingId(null);
    }
  }

  if (isLoading) {
    return <WishlistTableSkeleton />;
  }

  if (error) {
    return (
      <div
        role="alert"
        className="rounded-xl border border-red-200 bg-red-50 p-8 text-center sm:p-10"
      >
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
          <AlertTriangleIcon
            className="h-6 w-6 text-red-600"
            aria-hidden="true"
          />
        </div>
        <h2
          className="text-lg font-semibold text-[var(--brand-charcoal)]"
          style={{ fontFamily: "var(--font-heading)" }}
        >
          Unable to load your wishlist
        </h2>
        <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-[var(--brand-charcoal)]/70">
          {error}
        </p>
        <Button
          type="button"
          onClick={handleRetry}
          className="mt-5 h-10 rounded-lg bg-[var(--brand-pine)] px-4 text-sm font-semibold text-[var(--brand-ivory)] hover:bg-[var(--brand-pine)]/90"
        >
          <RotateCcwIcon className="h-4 w-4" aria-hidden="true" />
          Try Again
        </Button>
      </div>
    );
  }

  if (!items || items.length === 0) {
    return (
      <div className="rounded-xl border border-[var(--brand-sage)] bg-white px-6 py-12 text-center sm:py-14">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--brand-sage)]/60">
          <HeartIcon
            className="h-6 w-6 text-[var(--brand-pine)]"
            aria-hidden="true"
          />
        </div>
        <h2
          className="text-lg font-semibold text-[var(--brand-charcoal)]"
          style={{ fontFamily: "var(--font-heading)" }}
        >
          Your wishlist is empty
        </h2>
        <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-[var(--brand-charcoal)]/70">
          Save listings you love by tapping the heart icon on any listing, and
          they&apos;ll show up here.
        </p>
        <Link
          href="/listings"
          className="mt-5 inline-flex h-10 items-center justify-center rounded-lg bg-[var(--brand-pine)] px-4 text-sm font-semibold text-[var(--brand-ivory)] transition-colors hover:bg-[var(--brand-pine)]/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)] focus-visible:ring-offset-2"
        >
          Browse Listings
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-[var(--brand-charcoal)]/60">
        {items.length} saved {items.length === 1 ? "listing" : "listings"}
      </p>

      <div className="overflow-x-auto rounded-xl border border-[var(--brand-sage)] bg-white shadow-sm">
        <Table>
          <TableHeader>
            <TableRow className="bg-[var(--brand-sage)]/30 hover:bg-[var(--brand-sage)]/30">
              <TableHead className="h-11 px-4 font-semibold text-[var(--brand-charcoal)]">
                Product
              </TableHead>
              <TableHead className="hidden h-11 px-4 font-semibold text-[var(--brand-charcoal)] md:table-cell">
                Category
              </TableHead>
              <TableHead className="h-11 px-4 text-right font-semibold text-[var(--brand-charcoal)]">
                Price
              </TableHead>
              <TableHead className="hidden h-11 px-4 text-center font-semibold text-[var(--brand-charcoal)] sm:table-cell">
                Condition
              </TableHead>
              <TableHead className="hidden h-11 px-4 font-semibold text-[var(--brand-charcoal)] lg:table-cell">
                Location
              </TableHead>
              <TableHead className="h-11 px-4 text-right font-semibold text-[var(--brand-charcoal)]">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((item) => (
              <TableRow
                key={item._id}
                className="border-[var(--brand-sage)] hover:bg-[var(--brand-sage)]/10"
              >
                <TableCell className="max-w-[280px] px-4 py-3.5 align-middle">
                  <Link
                    href={`/listings/${encodeURIComponent(item._id)}`}
                    className="flex items-center gap-3 rounded-lg transition-colors hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)]"
                  >
                    <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-[var(--brand-sage)] bg-[var(--brand-sage)]/50">
                      {item.images[0] ? (
                        <Image
                          src={item.images[0]}
                          alt={item.title}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      ) : null}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate font-medium text-[var(--brand-charcoal)]">
                        {item.title}
                      </span>
                      <span className="mt-0.5 block text-xs capitalize text-[var(--brand-charcoal)]/60 sm:hidden">
                        {item.category ?? "Uncategorized"} ·{" "}
                        {CONDITION_LABELS[item.condition] ?? item.condition}
                      </span>
                    </span>
                  </Link>
                </TableCell>
                <TableCell className="hidden px-4 py-3.5 align-middle text-sm text-[var(--brand-charcoal)]/80 md:table-cell">
                  {item.category ?? "—"}
                </TableCell>
                <TableCell className="whitespace-nowrap px-4 py-3.5 align-middle text-right font-semibold text-[var(--brand-pine)]">
                  {formatAmount(item.price)}
                </TableCell>
                <TableCell className="hidden px-4 py-3.5 align-middle text-center sm:table-cell">
                  <span className="inline-flex items-center rounded-full bg-[var(--brand-sage)]/60 px-2.5 py-1 text-xs font-medium capitalize text-[var(--brand-charcoal)]/80">
                    {CONDITION_LABELS[item.condition] ?? item.condition}
                  </span>
                </TableCell>
                <TableCell className="hidden px-4 py-3.5 align-middle lg:table-cell">
                  <span className="inline-flex items-center gap-1.5 text-sm text-[var(--brand-charcoal)]/75">
                    <MapPinIcon
                      className="h-3.5 w-3.5 shrink-0 text-[var(--brand-pine)]/70"
                      aria-hidden="true"
                    />
                    <span className="truncate">{item.location}</span>
                  </span>
                </TableCell>
                <TableCell className="whitespace-nowrap px-4 py-3.5 text-right align-middle">
                  <div className="inline-flex items-center justify-end gap-2">
                    <Link
                      href={`/listings/${encodeURIComponent(item._id)}`}
                      aria-label={`View details for ${item.title}`}
                      className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-[var(--brand-sage)] bg-white px-2.5 text-xs font-medium text-[var(--brand-charcoal)] transition-colors duration-150 hover:border-[var(--brand-pine)]/40 hover:bg-[var(--brand-sage)]/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)] focus-visible:ring-offset-2"
                    >
                      <EyeIcon className="h-3.5 w-3.5" aria-hidden="true" />
                      View
                    </Link>
                    <button
                      type="button"
                      onClick={() => setItemToDelete(item)}
                      disabled={deletingId === item._id}
                      aria-label={`Remove ${item.title} from wishlist`}
                      className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-white px-2.5 text-xs font-medium text-red-600 transition-colors duration-150 hover:border-red-300 hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-60"
                    >
                      {deletingId === item._id ? (
                        <Loader2Icon
                          className="h-3.5 w-3.5 animate-spin"
                          aria-hidden="true"
                        />
                      ) : (
                        <Trash2Icon className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      Remove
                    </button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <AlertDialog
        open={itemToDelete !== null}
        onOpenChange={(open) => {
          if (!open && !isDeleting) {
            setItemToDelete(null);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove from wishlist?</AlertDialogTitle>
            <AlertDialogDescription>
              {itemToDelete
                ? `"${itemToDelete.title}" will be removed from your wishlist. You can always save it again later.`
                : "This listing will be removed from your wishlist."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={(event) => {
                event.preventDefault();
                void handleConfirmDelete();
              }}
              disabled={isDeleting}
              className="bg-red-600 text-white hover:bg-red-700"
            >
              {isDeleting ? (
                <>
                  <Loader2Icon className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Removing...
                </>
              ) : (
                "Remove"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
