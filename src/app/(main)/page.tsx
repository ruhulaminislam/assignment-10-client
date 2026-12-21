import { HeroSection } from "@/components/home/hero-section";
import { FeaturedListingsSection } from "@/components/home/featured-listings-section";
import { PopularCategoriesSection } from "@/components/home/popular-categories-section";
import { HowItWorksSection } from "@/components/home/how-it-works-section";
import { WhyChooseSection } from "@/components/home/why-choose-section";
import { TestimonialsSection } from "@/components/home/testimonials-section";
import { CtaSection } from "@/components/home/cta-section";
import { getListings, getPopularCategories, getPublicTestimonials } from "@/lib/api";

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

  // Fetch public testimonials from the API
  let reviews = [];
  try {
    reviews = await getPublicTestimonials({ limit: 10 });
  } catch (error) {
    // Fail gracefully - show empty state
    console.error("Failed to fetch testimonials:", error);
  }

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
