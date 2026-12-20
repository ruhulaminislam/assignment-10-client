import { AdminReviewsContent } from "@/components/admin/admin-reviews-content";

export const metadata = {
  title: "Manage Reviews | Admin Dashboard | Bechedaw.com",
  description:
    "View and moderate all buyer reviews submitted across the platform on Bechedaw.com.",
};

interface AdminReviewsPageProps {
  searchParams: Promise<{
    page?: string;
  }>;
}

export default async function AdminReviewsPage({
  searchParams,
}: AdminReviewsPageProps): Promise<React.JSX.Element> {
  const params = await searchParams;

  return (
    <div className="space-y-6">
      <div>
        <h1
          className="text-2xl font-bold text-[var(--brand-charcoal)] sm:text-3xl"
          style={{ fontFamily: "var(--font-heading)" }}
        >
          Manage Reviews
        </h1>
        <p className="mt-1 text-sm text-[var(--brand-charcoal)]/60">
          View and moderate all reviews submitted across the platform
        </p>
      </div>

      <AdminReviewsContent searchParams={params} />
    </div>
  );
}
