import { SearchListingsHeader } from "@/components/listings/search-listings-header";
import { ListingsFilters } from "@/components/listings/listings-filters";
import { ListingsGrid } from "@/components/listings/listings-grid";

export const metadata = {
  title: "Browse Listings | Bechedaw.com",
  description:
    "Browse thousands of pre-owned goods. Search, filter, and sort listings by category, price, condition, and location.",
};

interface ListingsPageProps {
  searchParams: Promise<{
    search?: string;
    category?: string;
    minPrice?: string;
    maxPrice?: string;
    condition?: string;
    location?: string;
    sort?: string;
    page?: string;
  }>;
}

export default async function ListingsPage({ searchParams }: ListingsPageProps): Promise<React.JSX.Element> {
  const params = await searchParams;

  return (
    <main className="min-h-screen bg-[var(--brand-ivory)]">
      {/* Search Header */}
      <SearchListingsHeader search={params.search} />

      {/* Main Content */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 lg:gap-8">
          {/* Filters Sidebar */}
          <aside className="lg:col-span-1">
            <ListingsFilters params={params} />
          </aside>

          {/* Listings Grid */}
          <div className="lg:col-span-3">
            <ListingsGrid params={params} />
          </div>
        </div>
      </div>
    </main>
  );
}
