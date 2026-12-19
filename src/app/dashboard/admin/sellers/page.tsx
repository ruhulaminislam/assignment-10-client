import { AdminSellersContent } from "@/components/admin/admin-sellers-content";

export const metadata = {
  title: "Manage Sellers | Admin Dashboard | Bechedaw.com",
  description: "Manage seller accounts, review applications, and approve sellers.",
};

interface AdminSellersPageProps {
  searchParams: Promise<{
    sellerStatus?: string;
    page?: string;
  }>;
}

export default async function AdminSellersPage({
  searchParams,
}: AdminSellersPageProps): Promise<React.JSX.Element> {
  const params = await searchParams;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1
          className="text-2xl font-bold text-[var(--brand-charcoal)] sm:text-3xl"
          style={{ fontFamily: "var(--font-heading)" }}
        >
          Manage Sellers
        </h1>
        <p className="mt-1 text-sm text-[var(--brand-charcoal)]/60">
          Review seller applications and manage seller accounts
        </p>
      </div>

      {/* Content */}
      <AdminSellersContent searchParams={params} />
    </div>
  );
}
