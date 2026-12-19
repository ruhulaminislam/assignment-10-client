import { AdminUsersContent } from "@/components/admin/admin-users-content";

export const metadata = {
  title: "Manage Users | Admin Dashboard | Bechedaw.com",
  description: "Manage user accounts, search users, and view user details.",
};

interface AdminUsersPageProps {
  searchParams: Promise<{
    search?: string;
    page?: string;
  }>;
}

export default async function AdminUsersPage({
  searchParams,
}: AdminUsersPageProps): Promise<React.JSX.Element> {
  const params = await searchParams;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1
          className="text-2xl font-bold text-[var(--brand-charcoal)] sm:text-3xl"
          style={{ fontFamily: "var(--font-heading)" }}
        >
          Manage Users
        </h1>
        <p className="mt-1 text-sm text-[var(--brand-charcoal)]/60">
          Search, view, and manage user accounts
        </p>
      </div>

      {/* Content */}
      <AdminUsersContent searchParams={params} />
    </div>
  );
}

