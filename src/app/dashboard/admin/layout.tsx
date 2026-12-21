import { redirect } from "next/navigation";
import { requireServerSession } from "@/lib/server-session";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { DashboardNavItem } from "@/components/dashboard/dashboard-nav-item";

interface AdminDashboardLayoutProps {
  children: React.ReactNode;
}

export default async function AdminDashboardLayout({
  children,
}: AdminDashboardLayoutProps): Promise<React.JSX.Element> {
  const session = await requireServerSession();
  const user = session.user as {
    id: string;
    name: string;
    email: string;
    image?: string | null;
    profileImage?: string | null;
    role?: string | null;
  };

  if (user.role !== "admin") {
    redirect("/unauthorized");
  }

  const navItems = (
    <>
      <DashboardNavItem
        href="/dashboard/admin"
        label="Overview"
        icon="layout-dashboard"
      />
      <DashboardNavItem
        href="/dashboard/admin/users"
        label="Manage Users"
        icon="users"
      />
      <DashboardNavItem
        href="/dashboard/admin/sellers"
        label="Manage Sellers"
        icon="store"
      />
      <DashboardNavItem
        href="/dashboard/admin/listings"
        label="Manage Listings"
        icon="list"
        //comite
      />
      <DashboardNavItem
        href="/dashboard/admin/categories"
        label="Manage Categories"
        icon="tag"
      />
      <DashboardNavItem
        href="/dashboard/admin/orders"
        label="Manage Orders"
        icon="package"
      />
      <DashboardNavItem
        href="/dashboard/admin/transactions"
        label="Manage Transactions"
        icon="credit-card"
      />
      <DashboardNavItem
        href="/dashboard/admin/reviews"
        label="Manage Reviews"
        icon="star"
      />
      <DashboardNavItem
        href="/dashboard/admin/profile"
        label="Profile Settings"
        icon="user-circle"
      />
    </>
  );

  return (
    <DashboardShell user={user} title="Admin Dashboard" navItems={navItems}>
      {children}
    </DashboardShell>
  );
}
