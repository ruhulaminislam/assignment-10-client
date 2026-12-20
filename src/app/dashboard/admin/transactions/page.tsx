import { AdminTransactionsContent } from "@/components/admin/admin-transactions-content";

export const metadata = {
  title: "Manage Transactions | Admin Dashboard | Bechedaw.com",
  description:
    "View, search, and filter all payment transactions across the platform on Bechedaw.com.",
};

interface AdminTransactionsPageProps {
  searchParams: Promise<{
    search?: string;
    status?: string;
    from?: string;
    to?: string;
    page?: string;
  }>;
}

export default async function AdminTransactionsPage({
  searchParams,
}: AdminTransactionsPageProps): Promise<React.JSX.Element> {
  const params = await searchParams;

  return (
    <div className="space-y-6">
      <div>
        <h1
          className="text-2xl font-bold text-[var(--brand-charcoal)] sm:text-3xl"
          style={{ fontFamily: "var(--font-heading)" }}
        >
          Manage Transactions
        </h1>
        <p className="mt-1 text-sm text-[var(--brand-charcoal)]/60">
          View, search, and filter all payment transactions across the platform
        </p>
      </div>

      <AdminTransactionsContent searchParams={params} />
    </div>
  );
}
