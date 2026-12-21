import { WishlistContent } from "@/components/user/wishlist-content";

export const metadata = {
  title: "My Wishlist | Seller Dashboard | Bechedaw.com",
  description:
    "View the listings you have saved to your wishlist on Bechedaw.com.",
};

export default function SellerWishlistPage(): React.JSX.Element {
  return (
    <div className="space-y-6">
      <div>
        <h1
          className="text-2xl font-bold text-[var(--brand-charcoal)] sm:text-3xl"
          style={{ fontFamily: "var(--font-heading)" }}
        >
          My Wishlist
        </h1>
        <p className="mt-1 text-sm text-[var(--brand-charcoal)]/60">
          Listings you&apos;ve saved for later
        </p>
      </div>

      <WishlistContent />
    </div>
  );
}
