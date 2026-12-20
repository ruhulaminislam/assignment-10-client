import { BuyerReviewsContent } from "@/components/user/buyer-reviews-content";

export const metadata = {
  title: "My Reviews | User Dashboard | Bechedaw.com",
  description:
    "View the reviews you have submitted for your delivered orders on Bechedaw.com.",
};

export default function UserReviewsPage(): React.JSX.Element {
  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 pb-8">
      <div>
        <h1
          className="text-2xl font-bold text-[var(--brand-charcoal)] sm:text-3xl"
          style={{ fontFamily: "var(--font-heading)" }}
        >
          My Reviews
        </h1>
        <p className="mt-1 text-sm text-[var(--brand-charcoal)]/60">
          Reviews you&apos;ve submitted for your delivered orders
        </p>
      </div>

      <BuyerReviewsContent />
    </div>
  );
}
