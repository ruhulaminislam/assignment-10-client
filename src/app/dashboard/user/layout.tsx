import { redirect } from "next/navigation";
import { requireServerSession } from "@/lib/server-session";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { DashboardNavItem } from "@/components/dashboard/dashboard-nav-item";

interface UserDashboardLayoutProps {
  children: React.ReactNode;
}

export default async function UserDashboardLayout({
  children,
}: UserDashboardLayoutProps): Promise<React.JSX.Element> {
  const session = await requireServerSession();
  const user = session.user as {
    id: string;
    name: string;
    email: string;
    image?: string | null;
    profileImage?: string | null;
    role?: string | null;
    sellerStatus?: string | null;
  };

  if (user.role === "seller" && user.sellerStatus === "approved") {
    redirect("/dashboard/seller");
  }

  if (user.role !== "user") {
    redirect("/unauthorized");
  }

  const navItems = (
    <>
      <DashboardNavItem
        href="/dashboard/user"
        label="Overview"
        icon="layout-dashboard"
      />
      <DashboardNavItem
        href="/dashboard/user/orders"
        label="My Orders"
        icon="package"
      />
      <DashboardNavItem
        href="/dashboard/user/payments"
        label="Payment History"
        icon="credit-card"
      />
      <DashboardNavItem
        href="/dashboard/user/reviews"
        label="My Reviews"
        icon="star"
      />
      <DashboardNavItem
        href="/dashboard/user/wishlist"
        label="Wishlist"
        icon="heart"
      />
      <DashboardNavItem
        href="/dashboard/user/become-seller"
        label="Become a Seller"
        icon="store"
      />
      <DashboardNavItem
        href="/dashboard/user/profile"
        label="Profile Settings"
        icon="user-circle"
      />
    </>
  );

  return (
    <DashboardShell user={user} title="User Dashboard" navItems={navItems}>
      {children}
    </DashboardShell>
  );
}
