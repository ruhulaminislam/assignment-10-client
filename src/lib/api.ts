const CATEGORIES_PATH = "/api/v1/categories";
const LISTINGS_PATH = "/api/v1/listings";

export type ListingCondition =
  | "new"
  | "like-new"
  | "used"
  | "refurbished";

export type ListingSort =
  | "price_asc"
  | "price_desc"
  | "newest"
  | "popular";

export interface PublicListingCategory {
  _id: string;
  name: string;
  description?: string;
  image?: string;
}

export interface PublicListingSeller {
  _id: string;
  name: string;
  profileImage: string | null;
  businessName?: string | null;
  businessDescription?: string | null;
}

export interface PublicListing {
  _id: string;
  title: string;
  description: string;
  images: string[];
  price: number;
  category: PublicListingCategory | null;
  condition: ListingCondition;
  location: string;
  seller: PublicListingSeller | null;
  status: string;
  isFeatured: boolean;
  views: number;
  createdAt: string;
}

export interface PublicListingsResult {
  listings: PublicListing[];
  total: number;
  page: number;
  totalPages: number;
}

export interface ListingsQueryParams {
  search?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  condition?: ListingCondition;
  location?: string;
  sort?: ListingSort;
  page?: number;
  limit?: number;
}

interface ListingsResponse {
  success: boolean;
  message?: string;
  data?: PublicListingsResult;
}

interface ListingDetailResponse {
  success: boolean;
  message?: string;
  data?: {
    listing?: PublicListing;
  };
}

export interface PublicCategory {
  _id: string;
  name: string;
  description: string;
  image: string;
  isActive: boolean;
}

export interface PopularCategory extends PublicCategory {
  listingCount: number;
}

interface CategoriesResponse {
  success: boolean;
  data?: PublicCategory[];
}

interface PopularCategoriesResponse {
  success: boolean;
  data?: PopularCategory[];
}

function getApiBaseUrl(): string {
  const baseUrl = process.env.NEXT_PUBLIC_SERVER_URL;
  if (!baseUrl) {
    throw new Error("NEXT_PUBLIC_SERVER_URL is not configured");
  }
  return baseUrl.replace(/\/+$/, "");
}

export async function getCategories(): Promise<PublicCategory[]> {
  const response = await fetch(`${getApiBaseUrl()}${CATEGORIES_PATH}`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Categories request failed with status ${response.status}`);
  }

  const body = (await response.json()) as CategoriesResponse;

  if (!body.success || !Array.isArray(body.data)) {
    throw new Error("Categories response was not in the expected format");
  }

  return body.data;
}

export async function getPopularCategories(): Promise<PopularCategory[]> {
  const response = await fetch(`${getApiBaseUrl()}${CATEGORIES_PATH}/popular`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Popular categories request failed with status ${response.status}`);
  }

  const body = (await response.json()) as PopularCategoriesResponse;

  if (!body.success || !Array.isArray(body.data)) {
    throw new Error("Popular categories response was not in the expected format");
  }

  return body.data;
}

function appendParam(
  queryParams: URLSearchParams,
  name: string,
  value: string | number | undefined
): void {
  if (value === undefined || value === "") {
    return;
  }
  queryParams.set(name, String(value));
}

export async function getListings(
  params: ListingsQueryParams = {},
): Promise<PublicListingsResult> {
  const queryParams = new URLSearchParams();

  appendParam(queryParams, "search", params.search);
  appendParam(queryParams, "category", params.category);
  appendParam(queryParams, "minPrice", params.minPrice);
  appendParam(queryParams, "maxPrice", params.maxPrice);
  appendParam(queryParams, "condition", params.condition);
  appendParam(queryParams, "location", params.location);
  appendParam(queryParams, "sort", params.sort);
  appendParam(queryParams, "page", params.page);
  appendParam(queryParams, "limit", params.limit);

  const queryString = queryParams.toString();
  const requestUrl = queryString
    ? `${getApiBaseUrl()}${LISTINGS_PATH}?${queryString}`
    : `${getApiBaseUrl()}${LISTINGS_PATH}`;

  const response = await fetch(requestUrl, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Listings request failed with status ${response.status}`);
  }

  const body = (await response.json()) as ListingsResponse;

  if (
    !body.success ||
    !body.data ||
    !Array.isArray(body.data.listings) ||
    typeof body.data.total !== "number" ||
    typeof body.data.page !== "number" ||
    typeof body.data.totalPages !== "number"
  ) {
    throw new Error("Listings response was not in the expected format");
  }

  return body.data;
}

export async function getListingById(
  listingId: string,
): Promise<PublicListing | null> {
  const response = await fetch(
    `${getApiBaseUrl()}${LISTINGS_PATH}/${encodeURIComponent(listingId)}`,
    {
      cache: "no-store",
    },
  );

  if (response.status === 404 || response.status === 400) {
    return null;
  }

  if (!response.ok) {
    throw new Error(
      `Listing details request failed with status ${response.status}`,
    );
  }

  const body = (await response.json()) as ListingDetailResponse;
  const listing = body.data?.listing;

  if (
    !body.success ||
    !listing ||
    typeof listing._id !== "string" ||
    !Array.isArray(listing.images)
  ) {
    throw new Error("Listing details response was not in the expected format");
  }

  return listing;
}

// Review types for Customer Testimonials
// These match the reviews collection schema defined in the database design

export interface PublicReviewListing {
  _id: string;
  title: string;
}

export interface PublicReviewUser {
  _id: string;
  name: string;
  profileImage: string | null;
}

export interface PublicReview {
  _id: string;
  orderId: string;
  reviewer: PublicReviewUser;
  seller: PublicReviewUser;
  listing: PublicReviewListing;
  rating: number;
  comment: string;
  createdAt: string;
  isVerifiedPurchase: boolean; // Computed: true when order.status = "delivered"
}
