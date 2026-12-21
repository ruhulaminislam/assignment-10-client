import { SearchListingsHeader } from "@/components/listings/search-listings-header";
import { ListingsSortBar } from "@/components/listings/listings-sort-bar";
import { ListingsFilters } from "@/components/listings/listings-filters";
import { ListingsGrid } from "@/components/listings/listings-grid";
import {
  getCategories,
  getListings,
  type ListingCondition,
  type ListingSort,
  type ListingsQueryParams,
} from "@/lib/api";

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

const CONDITIONS: ListingCondition[] = [
  "new",
  "like-new",
  "used",
  "refurbished",
];

const SORTS: ListingSort[] = ["price_asc", "price_desc", "newest", "popular"];

// Page size agreed for the Browse Listings grid; sent as `limit` to the API.
const LISTINGS_PAGE_SIZE = 9;

function parseOptionalNumber(raw: string | undefined): number | undefined {
  if (raw === undefined || raw.trim() === "") {
    return undefined;
  }
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined;
}

function parseOptionalInt(raw: string | undefined): number | undefined {
  const parsed = parseOptionalNumber(raw);
  return parsed === undefined ? undefined : Math.max(1, Math.floor(parsed));
}

function buildQueryParams(params: Awaited<ListingsPageProps["searchParams"]>): ListingsQueryParams {
  const condition = CONDITIONS.includes(
    params.condition as ListingCondition,
  )
    ? (params.condition as ListingCondition)
    : undefined;

  const sort = SORTS.includes(params.sort as ListingSort)
    ? (params.sort as ListingSort)
    : undefined;

  return {
    search: params.search?.trim() || undefined,
    category: params.category?.trim() || undefined,
    minPrice: parseOptionalNumber(params.minPrice),
    maxPrice: parseOptionalNumber(params.maxPrice),
    condition,
    location: params.location?.trim() || undefined,
    sort,
    page: parseOptionalInt(params.page),
    limit: LISTINGS_PAGE_SIZE,
  };
}

export default async function ListingsPage({ searchParams }: ListingsPageProps): Promise<React.JSX.Element> {
  const params = await searchParams;
  const queryParams = buildQueryParams(params);

  // Both requests are public. A failure in either throws, which is handled by
  // the route-level error boundary instead of rendering an empty success state.
  const [categories, listingsResult] = await Promise.all([
    getCategories(),
    getListings(queryParams),
  ]);

  return (
    <main className="min-h-screen bg-[var(--brand-ivory)]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-10 sm:pb-14">
        {/* Search Bar */}
        <SearchListingsHeader search={params.search} />

        {/* Sorting Bar */}
        <ListingsSortBar
          params={params}
          shownCount={listingsResult.listings.length}
          total={listingsResult.total}
          currentPage={listingsResult.page}
          totalPages={listingsResult.totalPages}
        />

        {/* Filter Sidebar & Product Grid */}
        <div className="mt-6 flex flex-col lg:flex-row lg:items-start gap-6 lg:gap-7">
          <aside className="w-full lg:w-60 xl:w-64 lg:shrink-0 lg:sticky lg:top-20 lg:self-start">
            <ListingsFilters params={params} categories={categories} />
          </aside>

          <div className="flex-1 min-w-0">
            <ListingsGrid params={params} result={listingsResult} hideSortBar />
          </div>
        </div>
      </div>
    </main>
  );
}
