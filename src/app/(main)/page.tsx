import { HeroSection } from "@/components/home/hero-section";
import { FeaturedListingsSection } from "@/components/home/featured-listings-section";
import { PopularCategoriesSection } from "@/components/home/popular-categories-section";
import { HowItWorksSection } from "@/components/home/how-it-works-section";
import { WhyChooseSection } from "@/components/home/why-choose-section";
import { TestimonialsSection } from "@/components/home/testimonials-section";
import { CtaSection } from "@/components/home/cta-section";
import { getListings, getPopularCategories } from "@/lib/api";

export default async function Home(): Promise<React.JSX.Element> {
  // Fetch all listings and filter for featured approved ones
  // Using the existing GET /api/v1/listings endpoint
  let featuredListings = [];
  let isLoading = false;

  try {
    const result = await getListings({ limit: 100 }); // Fetch enough to get all featured
    // Filter client-side for status === "approved" AND isFeatured === true
    featuredListings = result.listings.filter(
      (listing) => listing.status === "approved" && listing.isFeatured === true
    );
  } catch (error) {
    // Fail gracefully - show empty state
    console.error("Failed to fetch featured listings:", error);
  }

  // Fetch popular categories
  let popularCategories = [];
  let categoriesLoading = false;

  try {
    const categories = await getPopularCategories();
    // API returns categories sorted by listing count - keep order, limit to 5
    popularCategories = categories.slice(0, 5);
  } catch (error) {
    // Fail gracefully - show empty state
    console.error("Failed to fetch popular categories:", error);
  }

  // TODO: Wire Reviews API in Phase 7 (Reviews and Notifications)
  // 
  // When the Reviews API is ready (GET /api/v1/reviews endpoint):
  // 1. Create a getReviews() function in src/lib/api.ts that fetches PublicReview[]
  // 2. The API should return reviews with populated reviewer, seller, and listing data
  // 3. The API should compute isVerifiedPurchase based on order.status === "delivered"
  // 4. Replace the empty array below with: const reviews = await getReviews({ limit: 10 })
  // 5. Consider adding server-side data fetching or using React Server Components
  //
  // Example API response structure:
  // {
  //   success: true,
  //   data: [
  //     {
  //       _id: "...",
  //       orderId: "...",
  //       reviewer: { _id: "...", name: "...", profileImage: "..." },
  //       seller: { _id: "...", name: "...", profileImage: "..." },
  //       listing: { _id: "...", title: "..." },
  //       rating: 5,
  //       comment: "...",
  //       createdAt: "2024-01-15T10:30:00.000Z",
  //       isVerifiedPurchase: true
  //     }
  //   ]
  // }
  //
  // For now, pass empty array to show empty state
  const reviews: never[] = [];

  return (
    <main className="flex flex-col">
      <HeroSection />
      <FeaturedListingsSection listings={featuredListings} isLoading={isLoading} />
      <PopularCategoriesSection categories={popularCategories} isLoading={categoriesLoading} />
      <HowItWorksSection />
      <WhyChooseSection />
      <TestimonialsSection reviews={reviews} />
      <CtaSection />
    </main>
  );
}
