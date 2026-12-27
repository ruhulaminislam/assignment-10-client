import { redirect } from "next/navigation";
import { ClockIcon, XCircleIcon } from "lucide-react";
import { requireServerSession } from "@/lib/server-session";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { DashboardNavItem } from "@/components/dashboard/dashboard-nav-item";

interface SellerDashboardLayoutProps {
  children: React.ReactNode;
}

type SellerStatus = "pending" | "approved" | "rejected" | null;

function SellerPendingStatus(): React.JSX.Element {
  return (
    <div className="flex flex-1 items-center justify-center px-4 py-16">
      <div className="w-full max-w-md rounded-2xl border border-[var(--brand-sage)] bg-white p-8 text-center shadow-sm">
        <span
          className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-amber-50"
          aria-hidden="true"
        >
          <ClockIcon className="h-8 w-8 text-amber-500" />
        </span>
        <h1
          className="mb-2 text-xl font-bold text-[var(--brand-charcoal)]"
          style={{ fontFamily: "var(--font-heading)" }}
        >
          Application Under Review
        </h1>
        <p className="text-sm leading-relaxed text-[var(--brand-charcoal)]/70">
          Your seller application has been submitted and is currently being
          reviewed by our admin team. You will gain access to the seller
          dashboard once your application is approved.
        </p>
        <p className="mt-4 text-xs text-[var(--brand-charcoal)]/50">
          This typically takes 1–2 business days.
        </p>
      </div>
    </div>
  );
}

function SellerRejectedStatus(): React.JSX.Element {
  return (
    <div className="flex flex-1 items-center justify-center px-4 py-16">
      <div className="w-full max-w-md rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm">
        <span
          className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-red-50"
          aria-hidden="true"
        >
          <XCircleIcon className="h-8 w-8 text-red-500" />
        </span>
        <h1
          className="mb-2 text-xl font-bold text-[var(--brand-charcoal)]"
          style={{ fontFamily: "var(--font-heading)" }}
        >
          Application Not Approved
        </h1>
        <p className="text-sm leading-relaxed text-[var(--brand-charcoal)]/70">
          Your seller application was reviewed but was not approved at this
          time. Please contact support if you have questions or would like to
          submit a new application.
        </p>
      </div>
    </div>
  );
}

export default async function SellerDashboardLayout({
  children,
}: SellerDashboardLayoutProps): Promise<React.JSX.Element> {
  const session = await requireServerSession();
  const user = session.user as {
    id: string;
    name: string;
    email: string;
    image?: string | null;
    profileImage?: string | null;
    role?: string | null;
    sellerStatus?: SellerStatus;
  };

  if (user.role !== "seller") {
    redirect("/unauthorized");
  }

  const sellerStatus = (user.sellerStatus ?? null) as SellerStatus;

  const navItems = (
    <>
      <DashboardNavItem
        href="/dashboard/seller"
        label="Overview"
        icon="layout-dashboard"
      />
      <DashboardNavItem
        href="/dashboard/seller/listings"
        label="My Listings"
        icon="list"
      />
      <DashboardNavItem
        href="/dashboard/seller/listings/create"
        label="Create Listing"
        icon="plus-circle"
      />
      <DashboardNavItem
        href="/dashboard/seller/sales"
        label="My Sales"
        icon="shopping-bag"
      />
      <DashboardNavItem
        href="/dashboard/seller/payments"
        label="Payment History"
        icon="credit-card"
      />
      <DashboardNavItem
        href="/dashboard/seller/purchases"
        label="My Purchases"
        icon="package"
      />
      <DashboardNavItem
        href="/dashboard/seller/wishlist"
        label="Wishlist"
        icon="heart"
      />
      <DashboardNavItem
        href="/dashboard/seller/profile"
        label="Profile Settings"
        icon="user-circle"
      />
    </>
  );

  return (
    <DashboardShell user={user} title="Seller Dashboard" navItems={navItems}>
      {sellerStatus === "pending" ? (
        <SellerPendingStatus />
      ) : sellerStatus === "rejected" ? (
        <SellerRejectedStatus />
      ) : (
        children
      )}
    </DashboardShell>
  );
}
