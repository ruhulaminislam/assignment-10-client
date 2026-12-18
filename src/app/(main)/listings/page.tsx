import { SearchListingsHeader } from "@/components/listings/search-listings-header";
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
      {/* Search Header */}
      <SearchListingsHeader search={params.search} />

      {/* Main Content */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 lg:gap-8">
          {/* Filters Sidebar */}
          <aside className="lg:col-span-1 lg:sticky lg:top-20 lg:self-start">
            <ListingsFilters params={params} categories={categories} />
          </aside>

          {/* Listings Grid */}
          <div className="lg:col-span-3">
            <ListingsGrid params={params} result={listingsResult} />
          </div>
        </div>
      </div>
    </main>
  );
}
