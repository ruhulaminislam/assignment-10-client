import { requireServerSession } from "@/lib/server-session";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

/**
 * Authentication gate for the entire /dashboard tree. The visual dashboard
 * shell (sidebar, header, profile section) is rendered exactly once by each
 * role-specific layout (user, seller, admin) further down the tree.
 */
export default async function DashboardLayout({
  children,
}: DashboardLayoutProps): Promise<React.JSX.Element> {
  await requireServerSession();

  return <>{children}</>;
}
