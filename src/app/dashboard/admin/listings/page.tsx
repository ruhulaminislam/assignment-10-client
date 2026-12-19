import { AdminListingsContent } from "@/components/admin/admin-listings-content";

export const metadata = {
  title: "Manage Listings | Admin Dashboard | Bechedaw.com",
  description:
    "View and manage all marketplace listings across the platform on Bechedaw.com.",
};

interface AdminListingsPageProps {
  searchParams: Promise<{
    search?: string;
    status?: string;
    category?: string;
    sort?: string;
    page?: string;
  }>;
}

export default async function AdminListingsPage({
  searchParams,
}: AdminListingsPageProps): Promise<React.JSX.Element> {
  const params = await searchParams;

  return (
    <div className="space-y-6">
      <div>
        <h1
          className="text-2xl font-bold text-[var(--brand-charcoal)] sm:text-3xl"
          style={{ fontFamily: "var(--font-heading)" }}
        >
          Manage Listings
        </h1>
        <p className="mt-1 text-sm text-[var(--brand-charcoal)]/60">
          View, search, filter, and sort all marketplace listings
        </p>
      </div>

      <AdminListingsContent searchParams={params} />
    </div>
  );
}
