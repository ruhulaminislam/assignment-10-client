import { AdminOrdersContent } from "@/components/admin/admin-orders-content";

export const metadata = {
  title: "Manage Orders | Admin Dashboard | Bechedaw.com",
  description:
    "View, search, and filter all orders across the platform on Bechedaw.com.",
};

interface AdminOrdersPageProps {
  searchParams: Promise<{
    search?: string;
    status?: string;
    paymentStatus?: string;
    from?: string;
    to?: string;
    page?: string;
  }>;
}

export default async function AdminOrdersPage({
  searchParams,
}: AdminOrdersPageProps): Promise<React.JSX.Element> {
  const params = await searchParams;

  return (
    <div className="space-y-6">
      <div>
        <h1
          className="text-2xl font-bold text-[var(--brand-charcoal)] sm:text-3xl"
          style={{ fontFamily: "var(--font-heading)" }}
        >
          Manage Orders
        </h1>
        <p className="mt-1 text-sm text-[var(--brand-charcoal)]/60">
          View, search, and filter all orders across the platform
        </p>
      </div>

      <AdminOrdersContent searchParams={params} />
    </div>
  );
}
