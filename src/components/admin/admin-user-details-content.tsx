"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangleIcon,
  RotateCcwIcon,
  UserRoundXIcon,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { getAdminUserById, type AdminUserDetail } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { BanUserDialog } from "./ban-user-dialog";
import { PromoteSellerDialog } from "./promote-seller-dialog";
import { AdminUserDetails } from "./admin-user-details";

interface AdminUserDetailsContentProps {
  userId: string;
}

export function AdminUserDetailsContent({
  userId,
}: AdminUserDetailsContentProps): React.JSX.Element {
  const [detail, setDetail] = useState<AdminUserDetail | null>(null);
  const [isNotFound, setIsNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);
  const [isBanDialogOpen, setIsBanDialogOpen] = useState(false);
  const [isPromoteDialogOpen, setIsPromoteDialogOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function fetchUser() {
      setIsLoading(true);
      setError(null);
      setIsNotFound(false);

      try {
        const tokenResponse = (await authClient.$fetch("/token", {
          method: "GET",
        })) as {
          data?: { token?: unknown } | null;
          error?: { status?: number; message?: string } | null;
        };

        const tokenValue = tokenResponse.data?.token;
        if (typeof tokenValue !== "string" || !tokenValue) {
          throw new Error(
            tokenResponse.error?.message ||
              "Your session has expired. Please sign in again.",
          );
        }

        const data = await getAdminUserById(userId, tokenValue);

        if (!cancelled) {
          if (!data) {
            setDetail(null);
            setIsNotFound(true);
          } else {
            setDetail(data);
          }
          setIsLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          const message =
            err instanceof Error
              ? err.message
              : "Failed to load user details. Please try again.";
          if (message === "User not found.") {
            setIsNotFound(true);
          } else {
            setError(message);
          }
          setDetail(null);
          setIsLoading(false);
        }
      }
    }

    fetchUser();

    return () => {
      cancelled = true;
    };
  }, [userId, reloadKey]);

  const handleRetry = () => {
    setReloadKey((current) => current + 1);
  };

  const handleActionSuccess = () => {
    setReloadKey((current) => current + 1);
  };

  if (isLoading) {
    return (
      <div className="rounded-2xl border border-[var(--brand-sage)] bg-white p-8 shadow-sm">
        <div className="flex items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-[var(--brand-sage)] border-t-[var(--brand-pine)]" />
        </div>
      </div>
    );
  }

  if (isNotFound) {
    return (
      <div className="rounded-2xl border border-[var(--brand-sage)] bg-white px-6 py-12 text-center shadow-sm sm:py-14">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--brand-sage)]/60">
          <UserRoundXIcon
            className="h-5 w-5 text-[var(--brand-pine)]"
            aria-hidden="true"
          />
        </div>
        <h2
          className="text-lg font-semibold tracking-tight text-[var(--brand-charcoal)]"
          style={{ fontFamily: "var(--font-heading)" }}
        >
          User not found
        </h2>
        <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-[var(--brand-charcoal)]/65">
          We couldn&apos;t find a user with this ID. It may have been removed
          or the link may be incorrect.
        </p>
        <Link
          href="/dashboard/admin/users"
          className="mt-5 inline-flex h-11 items-center justify-center rounded-lg bg-[var(--brand-pine)] px-4 text-sm font-semibold text-[var(--brand-ivory)] transition-all duration-150 hover:bg-[var(--brand-pine)]/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)] focus-visible:ring-offset-2 active:scale-[0.99]"
        >
          Back to Manage Users
        </Link>
      </div>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-red-200 bg-red-50 px-6 py-12 text-center sm:py-14"
      >
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
          <AlertTriangleIcon
            className="h-5 w-5 text-red-600"
            aria-hidden="true"
          />
        </div>
        <h2
          className="text-lg font-semibold tracking-tight text-[var(--brand-charcoal)]"
          style={{ fontFamily: "var(--font-heading)" }}
        >
          Unable to load user details
        </h2>
        <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-[var(--brand-charcoal)]/70">
          {error}
        </p>
        <Button
          type="button"
          onClick={handleRetry}
          className="mt-5 h-11 rounded-lg bg-[var(--brand-pine)] px-4 text-sm font-semibold text-[var(--brand-ivory)] shadow-sm transition-all duration-150 hover:bg-[var(--brand-pine)]/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)] focus-visible:ring-offset-2 active:scale-[0.99]"
        >
          <RotateCcwIcon className="h-4 w-4" aria-hidden="true" />
          Try Again
        </Button>
      </div>
    );
  }

  if (!detail) {
    return (
      <div className="rounded-2xl border border-[var(--brand-sage)] bg-white px-6 py-12 text-center shadow-sm">
        <p className="text-sm text-[var(--brand-charcoal)]/60">
          No user details available.
        </p>
      </div>
    );
  }

  return (
    <>
      <AdminUserDetails
        detail={detail}
        onBanClick={() => setIsBanDialogOpen(true)}
        onPromoteClick={() => setIsPromoteDialogOpen(true)}
      />
      <BanUserDialog
        open={isBanDialogOpen}
        onOpenChange={setIsBanDialogOpen}
        onSuccess={handleActionSuccess}
        user={detail.user}
      />
      <PromoteSellerDialog
        open={isPromoteDialogOpen}
        onOpenChange={setIsPromoteDialogOpen}
        onSuccess={handleActionSuccess}
        user={detail.user}
      />
    </>
  );
}
