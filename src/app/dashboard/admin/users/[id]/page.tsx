import Link from "next/link";
import { ChevronLeftIcon } from "lucide-react";
import { AdminUserDetailsContent } from "@/components/admin/admin-user-details-content";

export const metadata = {
  title: "User Details | Admin Dashboard | Bechedaw.com",
  description:
    "View a user's profile, order summary, and recent orders on Bechedaw.com.",
};

interface AdminUserDetailsPageProps {
  params: Promise<{ id: string }>;
}

export default async function AdminUserDetailsPage({
  params,
}: AdminUserDetailsPageProps): Promise<React.JSX.Element> {
  const { id: userId } = await params;

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 pb-8">
      <div>
        <Link
          href="/dashboard/admin/users"
          className="-ml-2 inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-sm font-medium text-[var(--brand-charcoal)]/65 transition-colors duration-150 hover:bg-white hover:text-[var(--brand-pine)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)] focus-visible:ring-offset-2 sm:min-h-9"
        >
          <ChevronLeftIcon className="h-4 w-4" aria-hidden="true" />
          Back to Manage Users
        </Link>
        <h1
          className="mt-1 text-2xl font-bold tracking-tight text-[var(--brand-charcoal)] sm:text-3xl"
          style={{ fontFamily: "var(--font-heading)" }}
        >
          User Details
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[var(--brand-charcoal)]/60">
          View the user&apos;s profile, order summary, and recent orders
        </p>
      </div>

      <AdminUserDetailsContent userId={userId} />
    </div>
  );
}
