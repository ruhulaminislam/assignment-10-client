import { BecomeSellerContent } from "@/components/user/become-seller-content";

export default function UserBecomeSellerPage(): React.JSX.Element {
  return (
    <div className="space-y-6">
      <div>
        <h1
          className="text-2xl font-bold text-[var(--brand-charcoal)]"
          style={{ fontFamily: "var(--font-heading)" }}
        >
          Become a Seller
        </h1>
        <p className="mt-1 text-sm text-[var(--brand-charcoal)]/60">
          Apply to join our community of trusted sellers
        </p>
      </div>

      <BecomeSellerContent />
    </div>
  );
}
