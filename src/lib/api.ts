const CATEGORIES_PATH = "/api/v1/categories";
const LISTINGS_PATH = "/api/v1/listings";
const USERS_ME_PATH = "/api/v1/users/me";
const USERS_PATH = "/api/v1/users";
const SELLER_APPLICATIONS_PATH = "/api/v1/seller-applications";
const ORDERS_PATH = "/api/v1/orders";
const PAYMENTS_PATH = "/api/v1/payments";
const REVIEWS_PATH = "/api/v1/reviews";
const WISHLIST_PATH = "/api/v1/wishlist";
const ANALYTICS_PATH = "/api/v1/analytics";
const NOTIFICATIONS_PATH = "/api/v1/notifications";

export type ListingCondition =
  | "new"
  | "like-new"
  | "used"
  | "refurbished";

export type ListingStatus =
  | "pending"
  | "approved"
  | "active"
  | "rejected"
  | "sold";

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

export interface MyListingsQueryParams {
  status?: ListingStatus;
  page?: number;
  limit?: number;
}

export interface AdminListingsQueryParams {
  search?: string;
  status?: ListingStatus;
  category?: string;
  sort?: ListingSort;
  page?: number;
  limit?: number;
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

export interface CreateListingPayload {
  title: string;
  description: string;
  images: string[];
  price: number;
  categoryId: string;
  condition: ListingCondition;
  location: string;
}

export type UpdateListingPayload = Partial<CreateListingPayload>;

interface ListingsResponse {
  success: boolean;
  message?: string;
  data?: PublicListingsResult;
}

interface FeaturedListingsResponse {
  success: boolean;
  message?: string;
  data?: PublicListing[];
}

interface ListingDetailResponse {
  success: boolean;
  message?: string;
  data?: {
    listing?: PublicListing;
  };
}

interface ListingMutationResponse {
  success: boolean;
  message?: string;
  data?: { listing?: PublicListing } | PublicListing | null;
}

function extractListingFromMutation(
  body: unknown,
): PublicListing | null {
  if (typeof body !== "object" || body === null) {
    return null;
  }

  const data = (body as { data?: unknown }).data;
  if (typeof data !== "object" || data === null) {
    return null;
  }

  const candidate =
    "listing" in data
      ? (data as { listing?: unknown }).listing
      : data;

  if (typeof candidate !== "object" || candidate === null) {
    return null;
  }

  const listing = candidate as Partial<PublicListing>;
  if (typeof listing._id !== "string" || !Array.isArray(listing.images)) {
    return null;
  }

  return listing as PublicListing;
}

export interface PublicCategory {
  _id: string;
  name: string;
  description: string;
  image: string;
  isActive: boolean;
}

export interface AdminCategory extends PublicCategory {
  listingCount: number;
}

export interface PopularCategory extends PublicCategory {
  listingCount: number;
}

export interface CreateCategoryPayload {
  name: string;
  description: string;
  image: string;
  isActive?: boolean;
}

export interface UpdateCategoryPayload {
  name?: string;
  description?: string;
  image?: string;
  isActive?: boolean;
}

interface CategoriesResponse {
  success: boolean;
  data?: PublicCategory[] | AdminCategory[];
}

interface PopularCategoriesResponse {
  success: boolean;
  data?: PopularCategory[];
}

interface CreateCategoryResponse {
  success: boolean;
  message?: string;
  data?: PublicCategory;
}

interface UpdateCategoryResponse {
  success: boolean;
  message?: string;
  data?: PublicCategory;
}

export type ProfileUpdateField =
  | "name"
  | "profileImage"
  | "phone"
  | "address";

export type UpdateMyProfilePayload = Partial<
  Record<ProfileUpdateField, string>
>;

export type SellerProfileUpdateField =
  | "businessName"
  | "businessDescription"
  | "phone"
  | "address"
  | "profileImage";

export type UpdateSellerProfilePayload = Partial<
  Record<SellerProfileUpdateField, string>
>;

export interface UpdatedProfileUser {
  _id: string;
  name: string;
  email: string;
  role: string;
  sellerStatus: string | null;
  profileImage: string | null;
  phone: string | null;
  address: string | null;
  isBanned: boolean;
  isSuspended: boolean;
  businessName: string | null;
  businessDescription: string | null;
  createdAt: string;
}

interface UpdateMyProfileResponse {
  success?: boolean;
  message?: string;
  data?: {
    user?: UpdatedProfileUser;
  };
}

export class ProfileApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ProfileApiError";
    this.status = status;
  }
}

function getBackendErrorMessage(body: unknown): string | null {
  if (typeof body !== "object" || body === null) {
    return null;
  }
  const message = (body as { message?: unknown }).message;
  return typeof message === "string" && message.trim()
    ? message.trim()
    : null;
}

function getApiBaseUrl(): string {
  const baseUrl = process.env.NEXT_PUBLIC_SERVER_URL;
  if (!baseUrl) {
    throw new Error("NEXT_PUBLIC_SERVER_URL is not configured");
  }
  return baseUrl.replace(/\/+$/, "");
}

export async function getCategories(token?: string): Promise<PublicCategory[]> {
  const headers: HeadersInit = {
    "Content-Type": "application/json",
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${getApiBaseUrl()}${CATEGORIES_PATH}`, {
    cache: "no-store",
    headers,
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

export async function getAdminCategories(token: string): Promise<AdminCategory[]> {
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };

  const response = await fetch(`${getApiBaseUrl()}${CATEGORIES_PATH}`, {
    cache: "no-store",
    headers,
  });

  if (!response.ok) {
    throw new Error(`Categories request failed with status ${response.status}`);
  }

  const body = (await response.json()) as CategoriesResponse;

  if (!body.success || !Array.isArray(body.data)) {
    throw new Error("Categories response was not in the expected format");
  }

  // Type assertion: when authenticated as admin, we get AdminCategory[]
  return body.data as AdminCategory[];
}

export async function getPopularCategories(token?: string): Promise<PopularCategory[]> {
  const headers: HeadersInit = {
    "Content-Type": "application/json",
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${getApiBaseUrl()}${CATEGORIES_PATH}/popular`, {
    cache: "no-store",
    headers,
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

export async function createCategory(
  payload: CreateCategoryPayload,
  token: string,
): Promise<PublicCategory> {
  const response = await fetch(`${getApiBaseUrl()}${CATEGORIES_PATH}`, {
    method: "POST",
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    let errorMessage = `Failed to create category (status ${response.status})`;
    
    try {
      const body = await response.json();
      if (body && typeof body === "object" && "message" in body && typeof body.message === "string") {
        errorMessage = body.message;
      }
    } catch {
      // Ignore JSON parse errors
    }

    throw new Error(errorMessage);
  }

  const body = (await response.json()) as CreateCategoryResponse;

  if (!body.success || !body.data) {
    throw new Error("Category creation response was not in the expected format");
  }

  return body.data;
}

export async function updateCategory(
  categoryId: string,
  payload: UpdateCategoryPayload,
  token: string,
): Promise<PublicCategory> {
  const response = await fetch(`${getApiBaseUrl()}${CATEGORIES_PATH}/${categoryId}`, {
    method: "PATCH",
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    let errorMessage = `Failed to update category (status ${response.status})`;
    
    try {
      const body = await response.json();
      if (body && typeof body === "object" && "message" in body && typeof body.message === "string") {
        errorMessage = body.message;
      }
    } catch {
      // Ignore JSON parse errors
    }

    throw new Error(errorMessage);
  }

  const body = (await response.json()) as UpdateCategoryResponse;

  if (!body.success || !body.data) {
    throw new Error("Category update response was not in the expected format");
  }

  return body.data;
}

export async function deleteCategory(
  categoryId: string,
  token: string,
): Promise<void> {
  const response = await fetch(`${getApiBaseUrl()}${CATEGORIES_PATH}/${categoryId}`, {
    method: "DELETE",
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    let errorMessage = `Failed to delete category (status ${response.status})`;
    
    try {
      const body = await response.json();
      if (body && typeof body === "object" && "message" in body && typeof body.message === "string") {
        errorMessage = body.message;
      }
    } catch {
      // Ignore JSON parse errors
    }

    throw new Error(errorMessage);
  }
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
  console.log("Listings request URL:", requestUrl);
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

export async function getFeaturedListings(): Promise<PublicListing[]> {
  const response = await fetch(`${getApiBaseUrl()}${LISTINGS_PATH}/featured`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(
      `Featured listings request failed with status ${response.status}`,
    );
  }

  const body = (await response.json()) as FeaturedListingsResponse;

  if (!body.success || !Array.isArray(body.data)) {
    throw new Error("Featured listings response was not in the expected format");
  }

  return body.data;
}

export async function getMyListings(
  params: MyListingsQueryParams,
  token: string,
): Promise<PublicListingsResult> {
  const queryParams = new URLSearchParams();

  appendParam(queryParams, "status", params.status);
  appendParam(queryParams, "page", params.page);
  appendParam(queryParams, "limit", params.limit);

  const queryString = queryParams.toString();
  const requestUrl = queryString
    ? `${getApiBaseUrl()}${LISTINGS_PATH}/my?${queryString}`
    : `${getApiBaseUrl()}${LISTINGS_PATH}/my`;

  let response: Response;
  try {
    response = await fetch(requestUrl, {
      cache: "no-store",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  } catch {
    throw new Error(
      "Unable to reach the server. Please check your connection and try again.",
    );
  }

  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  const backendMessage = getBackendErrorMessage(body);

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error(
        backendMessage || "Your session has expired. Please sign in again.",
      );
    }
    if (response.status === 403) {
      throw new Error(
        backendMessage || "You do not have permission to access your listings.",
      );
    }
    if (response.status >= 500) {
      throw new Error(
        backendMessage ||
          "Something went wrong on the server. Please try again.",
      );
    }
    throw new Error(
      backendMessage ||
        `My listings request failed with status ${response.status}`,
    );
  }

  const parsed = body as ListingsResponse | null;

  if (
    !parsed ||
    !parsed.success ||
    !parsed.data ||
    !Array.isArray(parsed.data.listings) ||
    typeof parsed.data.total !== "number" ||
    typeof parsed.data.page !== "number" ||
    typeof parsed.data.totalPages !== "number"
  ) {
    throw new Error("My listings response was not in the expected format");
  }

  return parsed.data;
}

export async function getAdminSellerListings(
  sellerId: string,
  params: MyListingsQueryParams,
  token: string,
): Promise<PublicListingsResult> {
  const queryParams = new URLSearchParams();

  appendParam(queryParams, "status", params.status);
  appendParam(queryParams, "page", params.page);
  appendParam(queryParams, "limit", params.limit);

  const queryString = queryParams.toString();
  const requestUrl = queryString
    ? `${getApiBaseUrl()}${LISTINGS_PATH}/seller/${encodeURIComponent(sellerId)}?${queryString}`
    : `${getApiBaseUrl()}${LISTINGS_PATH}/seller/${encodeURIComponent(sellerId)}`;

  let response: Response;
  try {
    response = await fetch(requestUrl, {
      cache: "no-store",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  } catch {
    throw new Error(
      "Unable to reach the server. Please check your connection and try again.",
    );
  }

  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  const backendMessage = getBackendErrorMessage(body);

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error(
        backendMessage || "Your session has expired. Please sign in again.",
      );
    }
    if (response.status === 403) {
      throw new Error(
        backendMessage ||
          "You do not have permission to view this seller's listings.",
      );
    }
    if (response.status === 404) {
      throw new Error(backendMessage || "Seller not found.");
    }
    if (response.status >= 500) {
      throw new Error(
        backendMessage ||
          "Something went wrong on the server. Please try again.",
      );
    }
    throw new Error(
      backendMessage ||
        `Seller listings request failed with status ${response.status}`,
    );
  }

  const parsed = body as ListingsResponse | null;

  if (
    !parsed ||
    !parsed.success ||
    !parsed.data ||
    !Array.isArray(parsed.data.listings) ||
    typeof parsed.data.total !== "number" ||
    typeof parsed.data.page !== "number" ||
    typeof parsed.data.totalPages !== "number"
  ) {
    throw new Error(
      "Seller listings response was not in the expected format",
    );
  }

  return parsed.data;
}

export async function getAdminListings(
  params: AdminListingsQueryParams,
  token: string,
): Promise<PublicListingsResult> {
  const queryParams = new URLSearchParams();

  appendParam(queryParams, "search", params.search);
  appendParam(queryParams, "status", params.status);
  appendParam(queryParams, "category", params.category);
  appendParam(queryParams, "sort", params.sort);
  appendParam(queryParams, "page", params.page);
  appendParam(queryParams, "limit", params.limit);

  const queryString = queryParams.toString();
  const requestUrl = queryString
    ? `${getApiBaseUrl()}${LISTINGS_PATH}/admin?${queryString}`
    : `${getApiBaseUrl()}${LISTINGS_PATH}/admin`;

  let response: Response;
  try {
    response = await fetch(requestUrl, {
      cache: "no-store",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  } catch {
    throw new Error(
      "Unable to reach the server. Please check your connection and try again.",
    );
  }

  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  const backendMessage = getBackendErrorMessage(body);

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error(
        backendMessage || "Your session has expired. Please sign in again.",
      );
    }
    if (response.status === 403) {
      throw new Error(
        backendMessage || "You do not have permission to access admin listings.",
      );
    }
    if (response.status >= 500) {
      throw new Error(
        backendMessage ||
          "Something went wrong on the server. Please try again.",
      );
    }
    throw new Error(
      backendMessage ||
        `Admin listings request failed with status ${response.status}`,
    );
  }

  const parsed = body as ListingsResponse | null;

  if (
    !parsed ||
    !parsed.success ||
    !parsed.data ||
    !Array.isArray(parsed.data.listings) ||
    typeof parsed.data.total !== "number" ||
    typeof parsed.data.page !== "number" ||
    typeof parsed.data.totalPages !== "number"
  ) {
    throw new Error("Admin listings response was not in the expected format");
  }

  return parsed.data;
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

export async function createListing(
  payload: CreateListingPayload,
  token: string,
): Promise<PublicListing> {
  let response: Response;
  try {
    response = await fetch(`${getApiBaseUrl()}${LISTINGS_PATH}`, {
      method: "POST",
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error(
      "Unable to reach the server. Please check your connection and try again.",
    );
  }

  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  const backendMessage = getBackendErrorMessage(body);

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error(
        backendMessage || "Your session has expired. Please sign in again.",
      );
    }
    if (response.status === 403) {
      throw new Error(
        backendMessage || "You do not have permission to create listings.",
      );
    }
    if (response.status === 400) {
      throw new Error(
        backendMessage || "Please check the listing details and try again.",
      );
    }
    if (response.status >= 500) {
      throw new Error(
        backendMessage ||
          "Something went wrong on the server. Please try again.",
      );
    }
    throw new Error(
      backendMessage ||
        `Listing creation failed with status ${response.status}`,
    );
  }

  const parsed = body as ListingMutationResponse | null;
  const listing = extractListingFromMutation(body);

  if (!parsed || parsed.success !== true || !listing) {
    throw new Error("Listing creation response was not in the expected format");
  }

  return listing;
}

export async function updateListing(
  listingId: string,
  payload: UpdateListingPayload,
  token: string,
): Promise<PublicListing | null> {
  if (!listingId) {
    throw new Error("Listing ID is required");
  }

  let response: Response;
  try {
    response = await fetch(
      `${getApiBaseUrl()}${LISTINGS_PATH}/${encodeURIComponent(listingId)}`,
      {
        method: "PATCH",
        cache: "no-store",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      },
    );
  } catch {
    throw new Error(
      "Unable to reach the server. Please check your connection and try again.",
    );
  }

  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  const backendMessage = getBackendErrorMessage(body);

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error(
        backendMessage || "Your session has expired. Please sign in again.",
      );
    }
    if (response.status === 403) {
      throw new Error(
        backendMessage || "You do not have permission to update this listing.",
      );
    }
    if (response.status === 404) {
      throw new Error(backendMessage || "Listing not found.");
    }
    if (response.status === 400 || response.status === 409) {
      throw new Error(
        backendMessage || "This listing cannot be updated as requested.",
      );
    }
    if (response.status >= 500) {
      throw new Error(
        backendMessage ||
          "Something went wrong on the server. Please try again.",
      );
    }
    throw new Error(
      backendMessage || `Listing update failed with status ${response.status}`,
    );
  }

  const parsed = body as ListingMutationResponse | null;
  if (!parsed || parsed.success !== true) {
    throw new Error("Listing update response was not in the expected format");
  }

  return extractListingFromMutation(body);
}

export async function updateAdminListingStatus(
  listingId: string,
  status: ListingStatus,
  token: string,
): Promise<PublicListing> {
  if (!listingId) {
    throw new Error("Listing ID is required");
  }

  let response: Response;
  try {
    response = await fetch(
      `${getApiBaseUrl()}${LISTINGS_PATH}/${encodeURIComponent(listingId)}/status`,
      {
        method: "PATCH",
        cache: "no-store",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      },
    );
  } catch {
    throw new Error(
      "Unable to reach the server. Please check your connection and try again.",
    );
  }

  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  const backendMessage = getBackendErrorMessage(body);

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error(
        backendMessage || "Your session has expired. Please sign in again.",
      );
    }
    if (response.status === 403) {
      throw new Error(
        backendMessage ||
          "You do not have permission to update this listing's status.",
      );
    }
    if (response.status === 404) {
      throw new Error(backendMessage || "Listing not found.");
    }
    if (response.status === 400 || response.status === 409) {
      throw new Error(
        backendMessage || "This listing status transition is not allowed.",
      );
    }
    if (response.status >= 500) {
      throw new Error(
        backendMessage ||
          "Something went wrong on the server. Please try again.",
      );
    }
    throw new Error(
      backendMessage ||
        `Listing status update failed with status ${response.status}`,
    );
  }

  const parsed = body as ListingMutationResponse | null;
  const updatedListing = extractListingFromMutation(body);
  if (!parsed || parsed.success !== true || !updatedListing) {
    throw new Error(
      "Listing status update response was not in the expected format",
    );
  }

  return updatedListing;
}

export async function toggleAdminListingFeature(
  listingId: string,
  isFeatured: boolean,
  token: string,
): Promise<PublicListing> {
  if (!listingId) {
    throw new Error("Listing ID is required");
  }

  let response: Response;
  try {
    response = await fetch(
      `${getApiBaseUrl()}${LISTINGS_PATH}/${encodeURIComponent(listingId)}/feature`,
      {
        method: "PATCH",
        cache: "no-store",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ isFeatured }),
      },
    );
  } catch {
    throw new Error(
      "Unable to reach the server. Please check your connection and try again.",
    );
  }

  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  const backendMessage = getBackendErrorMessage(body);

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error(
        backendMessage || "Your session has expired. Please sign in again.",
      );
    }
    if (response.status === 403) {
      throw new Error(
        backendMessage ||
          "You do not have permission to update this listing's featured status.",
      );
    }
    if (response.status === 404) {
      throw new Error(backendMessage || "Listing not found.");
    }
    if (response.status === 400 || response.status === 409) {
      throw new Error(
        backendMessage || "This listing's featured status cannot be updated.",
      );
    }
    if (response.status >= 500) {
      throw new Error(
        backendMessage ||
          "Something went wrong on the server. Please try again.",
      );
    }
    throw new Error(
      backendMessage ||
        `Listing feature update failed with status ${response.status}`,
    );
  }

  const parsed = body as ListingMutationResponse | null;
  const updatedListing = extractListingFromMutation(body);
  if (!parsed || parsed.success !== true || !updatedListing) {
    throw new Error(
      "Listing feature update response was not in the expected format",
    );
  }

  return updatedListing;
}

export async function deleteListing(
  listingId: string,
  token: string,
): Promise<void> {
  if (!listingId) {
    throw new Error("Listing ID is required");
  }

  let response: Response;
  try {
    response = await fetch(
      `${getApiBaseUrl()}${LISTINGS_PATH}/${encodeURIComponent(listingId)}`,
      {
        method: "DELETE",
        cache: "no-store",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );
  } catch {
    throw new Error(
      "Unable to reach the server. Please check your connection and try again.",
    );
  }

  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  const backendMessage = getBackendErrorMessage(body);

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error(
        backendMessage || "Your session has expired. Please sign in again.",
      );
    }
    if (response.status === 403) {
      throw new Error(
        backendMessage || "You do not have permission to delete this listing.",
      );
    }
    if (response.status === 404) {
      throw new Error(backendMessage || "Listing not found.");
    }
    if (response.status === 400 || response.status === 409) {
      throw new Error(
        backendMessage || "This listing cannot be deleted.",
      );
    }
    if (response.status >= 500) {
      throw new Error(
        backendMessage ||
          "Something went wrong on the server. Please try again.",
      );
    }
    throw new Error(
      backendMessage || `Listing deletion failed with status ${response.status}`,
    );
  }

  if (
    typeof body === "object" &&
    body !== null &&
    "success" in body &&
    (body as { success?: unknown }).success === false
  ) {
    throw new Error(
      backendMessage || "Listing deletion was not completed. Please try again.",
    );
  }
}

export async function updateMyProfile(
  payload: UpdateMyProfilePayload,
  token: string,
): Promise<UpdatedProfileUser> {
  let response: Response;
  try {
    response = await fetch(`${getApiBaseUrl()}${USERS_ME_PATH}`, {
      method: "PATCH",
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new ProfileApiError(
      "Unable to reach the server. Please check your connection and try again.",
      0,
    );
  }

  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  const backendMessage = getBackendErrorMessage(body);

  if (!response.ok) {
    if (response.status === 401) {
      throw new ProfileApiError(
        backendMessage || "Your session has expired. Please sign in again.",
        401,
      );
    }
    if (response.status === 403) {
      throw new ProfileApiError(
        backendMessage || "You do not have permission to update this profile.",
        403,
      );
    }
    if (response.status >= 500) {
      throw new ProfileApiError(
        backendMessage ||
          "Something went wrong on the server. Please try again.",
        response.status,
      );
    }
    throw new ProfileApiError(
      backendMessage || "Unable to update your profile. Please try again.",
      response.status,
    );
  }

  const parsed = body as UpdateMyProfileResponse | null;
  if (!parsed || parsed.success !== true || !parsed.data?.user) {
    throw new ProfileApiError(
      "The server returned an unexpected profile response. Please try again.",
      response.status,
    );
  }

  return parsed.data.user;
}

export async function updateSellerProfile(
  payload: UpdateSellerProfilePayload,
  token: string,
): Promise<UpdatedProfileUser> {
  let response: Response;
  try {
    response = await fetch(`${getApiBaseUrl()}${USERS_ME_PATH}/seller-profile`, {
      method: "PATCH",
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new ProfileApiError(
      "Unable to reach the server. Please check your connection and try again.",
      0,
    );
  }

  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  const backendMessage = getBackendErrorMessage(body);

  if (!response.ok) {
    if (response.status === 401) {
      throw new ProfileApiError(
        backendMessage || "Your session has expired. Please sign in again.",
        401,
      );
    }
    if (response.status === 403) {
      throw new ProfileApiError(
        backendMessage || "You do not have permission to update this seller profile.",
        403,
      );
    }
    if (response.status >= 500) {
      throw new ProfileApiError(
        backendMessage ||
          "Something went wrong on the server. Please try again.",
        response.status,
      );
    }
    throw new ProfileApiError(
      backendMessage || "Unable to update your seller profile. Please try again.",
      response.status,
    );
  }

  const parsed = body as UpdateMyProfileResponse | null;
  if (!parsed || parsed.success !== true || !parsed.data?.user) {
    throw new ProfileApiError(
      "The server returned an unexpected profile response. Please try again.",
      response.status,
    );
  }

  return parsed.data.user;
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

// Admin Users List types and API
export interface AdminUserListItem {
  _id: string;
  name: string;
  email: string;
  role: string;
  isBanned: boolean;
  createdAt: string;
}

export interface AdminUsersListResult {
  users: AdminUserListItem[];
  total: number;
  page: number;
  totalPages: number;
}

export interface AdminUsersQueryParams {
  search?: string;
  page?: number;
  limit?: number;
}

interface AdminUsersResponse {
  success: boolean;
  message?: string;
  data?: AdminUsersListResult;
}

export async function getAdminUsersList(
  params: AdminUsersQueryParams,
  token: string,
): Promise<AdminUsersListResult> {
  const queryParams = new URLSearchParams();

  if (params.search) {
    queryParams.set("search", params.search);
  }
  if (params.page !== undefined) {
    queryParams.set("page", String(params.page));
  }
  if (params.limit !== undefined) {
    queryParams.set("limit", String(params.limit));
  }

  const queryString = queryParams.toString();
  const requestUrl = queryString
    ? `${getApiBaseUrl()}${USERS_PATH}?${queryString}`
    : `${getApiBaseUrl()}${USERS_PATH}`;

  const response = await fetch(requestUrl, {
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error("Your session has expired. Please sign in again.");
    }
    if (response.status === 403) {
      throw new Error("You do not have permission to access this resource.");
    }
    throw new Error(
      `Admin users request failed with status ${response.status}`,
    );
  }

  const body = (await response.json()) as AdminUsersResponse;

  if (
    !body.success ||
    !body.data ||
    !Array.isArray(body.data.users) ||
    typeof body.data.total !== "number" ||
    typeof body.data.page !== "number" ||
    typeof body.data.totalPages !== "number"
  ) {
    throw new Error("Admin users response was not in the expected format");
  }

  return body.data;
}

// Admin User Detail types and APIs
export interface AdminUserRecentOrder {
  _id: string;
  listingId: { _id: string; title: string } | null;
  amount: number;
  status: OrderStatus;
  paymentStatus: OrderPaymentStatus;
  createdAt: string;
}

export interface AdminUserOrdersSummary {
  totalOrders: number;
  totalSpent: number;
  recentOrders: AdminUserRecentOrder[];
}

export interface AdminUserDetail {
  user: UpdatedProfileUser;
  ordersSummary: AdminUserOrdersSummary;
}

interface AdminUserDetailResponse {
  success: boolean;
  message?: string;
  data?: AdminUserDetail;
}

export async function getAdminUserById(
  userId: string,
  token: string,
): Promise<AdminUserDetail> {
  const response = await fetch(
    `${getApiBaseUrl()}${USERS_PATH}/${encodeURIComponent(userId)}`,
    {
      cache: "no-store",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error("Your session has expired. Please sign in again.");
    }
    if (response.status === 403) {
      throw new Error("You do not have permission to access this resource.");
    }
    if (response.status === 404) {
      throw new Error("User not found.");
    }
    throw new Error(
      `Admin user request failed with status ${response.status}`,
    );
  }

  const body = (await response.json()) as AdminUserDetailResponse;

  if (!body.success || !body.data?.user || !body.data.ordersSummary) {
    throw new Error("Admin user response was not in the expected format");
  }

  return body.data;
}

interface AdminUserActionResponse {
  success?: boolean;
  message?: string;
  data?: {
    user?: UpdatedProfileUser;
  };
}

async function patchAdminUserAction(
  userId: string,
  action: "ban" | "promote",
  payload: Record<string, unknown> | null,
  token: string,
  fallbackMessage: string,
): Promise<UpdatedProfileUser> {
  let response: Response;
  try {
    response = await fetch(
      `${getApiBaseUrl()}${USERS_PATH}/${encodeURIComponent(userId)}/${action}`,
      {
        method: "PATCH",
        cache: "no-store",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: payload ? JSON.stringify(payload) : undefined,
      },
    );
  } catch {
    throw new ProfileApiError(
      "Unable to reach the server. Please check your connection and try again.",
      0,
    );
  }

  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  const backendMessage = getBackendErrorMessage(body);

  if (!response.ok) {
    if (response.status === 401) {
      throw new ProfileApiError(
        backendMessage || "Your session has expired. Please sign in again.",
        401,
      );
    }
    if (response.status === 403) {
      throw new ProfileApiError(
        backendMessage || "You do not have permission to perform this action.",
        403,
      );
    }
    if (response.status >= 500) {
      throw new ProfileApiError(
        backendMessage ||
          "Something went wrong on the server. Please try again.",
        response.status,
      );
    }
    throw new ProfileApiError(
      backendMessage || fallbackMessage,
      response.status,
    );
  }

  const parsed = body as AdminUserActionResponse | null;
  if (!parsed || parsed.success !== true || !parsed.data?.user) {
    throw new ProfileApiError(
      "The server returned an unexpected response. Please try again.",
      response.status,
    );
  }

  return parsed.data.user;
}

export async function updateUserBanStatus(
  userId: string,
  isBanned: boolean,
  token: string,
): Promise<UpdatedProfileUser> {
  return patchAdminUserAction(
    userId,
    "ban",
    { isBanned },
    token,
    "Unable to update the user's ban status. Please try again.",
  );
}

export async function promoteUserToSeller(
  userId: string,
  token: string,
): Promise<UpdatedProfileUser> {
  return patchAdminUserAction(
    userId,
    "promote",
    null,
    token,
    "Unable to promote this user to seller. Please try again.",
  );
}

// Admin Sellers List types and API
export type SellerStatus = "pending" | "approved" | "rejected";

export interface AdminSellerListItem {
  _id: string;
  name: string;
  email: string;
  sellerStatus: SellerStatus;
  businessName: string | null;
  isBanned: boolean;
  createdAt: string;
}

export interface AdminSellersListResult {
  sellers: AdminSellerListItem[];
  total: number;
  page: number;
  totalPages: number;
}

export interface AdminSellersQueryParams {
  sellerStatus?: SellerStatus;
  page?: number;
  limit?: number;
}

export interface UpdateSellerStatusPayload {
  sellerStatus: SellerStatus;
}

interface UpdateSellerStatusResponse {
  success?: boolean;
  message?: string;
  data?: {
    user?: UpdatedProfileUser;
  };
}

interface AdminSellersResponse {
  success: boolean;
  message?: string;
  data?: AdminSellersListResult;
}

export async function getAdminSellersList(
  params: AdminSellersQueryParams,
  token: string,
): Promise<AdminSellersListResult> {
  const queryParams = new URLSearchParams();

  if (params.sellerStatus) {
    queryParams.set("sellerStatus", params.sellerStatus);
  }
  if (params.page !== undefined) {
    queryParams.set("page", String(params.page));
  }
  if (params.limit !== undefined) {
    queryParams.set("limit", String(params.limit));
  }

  const queryString = queryParams.toString();
  const requestUrl = queryString
    ? `${getApiBaseUrl()}${USERS_PATH}/sellers?${queryString}`
    : `${getApiBaseUrl()}${USERS_PATH}/sellers`;

  const response = await fetch(requestUrl, {
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error("Your session has expired. Please sign in again.");
    }
    if (response.status === 403) {
      throw new Error("You do not have permission to access this resource.");
    }
    throw new Error(
      `Admin sellers request failed with status ${response.status}`,
    );
  }

  const body = (await response.json()) as AdminSellersResponse;

  if (
    !body.success ||
    !body.data ||
    !Array.isArray(body.data.sellers) ||
    typeof body.data.total !== "number" ||
    typeof body.data.page !== "number" ||
    typeof body.data.totalPages !== "number"
  ) {
    throw new Error("Admin sellers response was not in the expected format");
  }

  return body.data;
}

export async function updateSellerStatus(
  userId: string,
  payload: UpdateSellerStatusPayload,
  token: string,
): Promise<UpdatedProfileUser> {
  let response: Response;
  try {
    response = await fetch(
      `${getApiBaseUrl()}${USERS_PATH}/${encodeURIComponent(userId)}/seller-status`,
      {
        method: "PATCH",
        cache: "no-store",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      },
    );
  } catch {
    throw new ProfileApiError(
      "Unable to reach the server. Please check your connection and try again.",
      0,
    );
  }

  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  const backendMessage = getBackendErrorMessage(body);

  if (!response.ok) {
    if (response.status === 401) {
      throw new ProfileApiError(
        backendMessage || "Your session has expired. Please sign in again.",
        401,
      );
    }
    if (response.status === 403) {
      throw new ProfileApiError(
        backendMessage || "You do not have permission to update seller status.",
        403,
      );
    }
    if (response.status >= 500) {
      throw new ProfileApiError(
        backendMessage ||
          "Something went wrong on the server. Please try again.",
        response.status,
      );
    }
    throw new ProfileApiError(
      backendMessage || "Unable to update seller status. Please try again.",
      response.status,
    );
  }

  const parsed = body as UpdateSellerStatusResponse | null;
  if (!parsed || parsed.success !== true || !parsed.data?.user) {
    throw new ProfileApiError(
      "The server returned an unexpected seller status response. Please try again.",
      response.status,
    );
  }

  return parsed.data.user;
}

// Seller Application types and APIs
export type SellerApplicationStatus = "pending" | "approved" | "rejected";

export interface SellerApplication {
  _id: string;
  userId: string;
  businessName: string;
  businessDescription: string;
  nidOrDocument: string;
  status: SellerApplicationStatus;
  reviewedBy: string | null;
  reviewedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateSellerApplicationPayload {
  businessName: string;
  businessDescription: string;
  nidOrDocument: string;
}

interface SellerApplicationResponse {
  success: boolean;
  message?: string;
  data?: SellerApplication | null;
}

export async function createSellerApplication(
  payload: CreateSellerApplicationPayload,
  token: string,
): Promise<SellerApplication> {
  let response: Response;
  try {
    response = await fetch(
      `${getApiBaseUrl()}${SELLER_APPLICATIONS_PATH}`,
      {
        method: "POST",
        cache: "no-store",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      },
    );
  } catch {
    throw new Error(
      "Unable to reach the server. Please check your connection and try again.",
    );
  }

  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  const backendMessage = getBackendErrorMessage(body);

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error(
        backendMessage || "Your session has expired. Please sign in again.",
      );
    }
    if (response.status === 403) {
      throw new Error(
        backendMessage ||
          "You do not have permission to submit a seller application.",
      );
    }
    if (response.status === 409) {
      throw new Error(
        backendMessage || "You already have a pending application.",
      );
    }
    if (response.status >= 500) {
      throw new Error(
        backendMessage ||
          "Something went wrong on the server. Please try again.",
      );
    }
    throw new Error(
      backendMessage ||
        "Unable to submit your application. Please try again.",
    );
  }

  const parsed = body as SellerApplicationResponse | null;
  if (!parsed || parsed.success !== true || !parsed.data) {
    throw new Error(
      "The server returned an unexpected response. Please try again.",
    );
  }

  return parsed.data;
}

export async function getMySellerApplication(
  token: string,
): Promise<SellerApplication | null> {
  let response: Response;
  try {
    response = await fetch(
      `${getApiBaseUrl()}${SELLER_APPLICATIONS_PATH}/my`,
      {
        cache: "no-store",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );
  } catch {
    throw new Error(
      "Unable to reach the server. Please check your connection and try again.",
    );
  }

  if (response.status === 404) {
    return null;
  }

  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  const backendMessage = getBackendErrorMessage(body);

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error(
        backendMessage || "Your session has expired. Please sign in again.",
      );
    }
    if (response.status >= 500) {
      throw new Error(
        backendMessage ||
          "Something went wrong on the server. Please try again.",
      );
    }
    throw new Error(
      backendMessage ||
        "Unable to retrieve your application. Please try again.",
    );
  }

  const parsed = body as SellerApplicationResponse | null;
  if (!parsed || parsed.success !== true) {
    throw new Error(
      "The server returned an unexpected response. Please try again.",
    );
  }

  return parsed.data || null;
}

// Admin Seller Applications List API
export interface AdminSellerApplication {
  _id: string;
  userId: string;
  businessName: string;
  businessDescription: string;
  nidOrDocument: string;
  status: SellerApplicationStatus;
  reviewedBy: string | null;
  reviewedAt: string | null;
  createdAt: string;
  updatedAt: string;
  applicant: {
    _id: string;
    name: string;
    email: string;
    isBanned: boolean;
  };
}

export interface AdminSellerApplicationsQueryParams {
  status?: SellerApplicationStatus;
  page: number;
  limit: number;
}

export interface AdminSellerApplicationsListResult {
  applications: AdminSellerApplication[];
  total: number;
  page: number;
  totalPages: number;
}

interface AdminSellerApplicationsResponse {
  success: boolean;
  message?: string;
  data?: AdminSellerApplicationsListResult;
}

export async function getAdminSellerApplicationsList(
  params: AdminSellerApplicationsQueryParams,
  token: string,
): Promise<AdminSellerApplicationsListResult> {
  const queryParams = new URLSearchParams();

  if (params.status) {
    queryParams.set("status", params.status);
  }
  if (params.page !== undefined) {
    queryParams.set("page", String(params.page));
  }
  if (params.limit !== undefined) {
    queryParams.set("limit", String(params.limit));
  }

  const queryString = queryParams.toString();
  const requestUrl = queryString
    ? `${getApiBaseUrl()}${SELLER_APPLICATIONS_PATH}?${queryString}`
    : `${getApiBaseUrl()}${SELLER_APPLICATIONS_PATH}`;

  const response = await fetch(requestUrl, {
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error("Your session has expired. Please sign in again.");
    }
    if (response.status === 403) {
      throw new Error("You do not have permission to access this resource.");
    }
    throw new Error(
      `Admin seller applications request failed with status ${response.status}`,
    );
  }

  const body = (await response.json()) as AdminSellerApplicationsResponse;

  if (
    !body.success ||
    !body.data ||
    !Array.isArray(body.data.applications) ||
    typeof body.data.total !== "number" ||
    typeof body.data.page !== "number" ||
    typeof body.data.totalPages !== "number"
  ) {
    throw new Error(
      "Admin seller applications response was not in the expected format",
    );
  }

  return body.data;
}

export interface ReviewSellerApplicationPayload {
  status: "approved" | "rejected";
}

interface ReviewedSellerApplicationResponse {
  success?: boolean;
  message?: string;
  data?: SellerApplication;
}

export async function reviewSellerApplication(
  applicationId: string,
  payload: ReviewSellerApplicationPayload,
  token: string,
): Promise<SellerApplication> {
  let response: Response;
  try {
    response = await fetch(
      `${getApiBaseUrl()}${SELLER_APPLICATIONS_PATH}/${encodeURIComponent(applicationId)}/review`,
      {
        method: "PATCH",
        cache: "no-store",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      },
    );
  } catch {
    throw new ProfileApiError(
      "Unable to reach the server. Please check your connection and try again.",
      0,
    );
  }

  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  const backendMessage = getBackendErrorMessage(body);

  if (!response.ok) {
    if (response.status === 401) {
      throw new ProfileApiError(
        backendMessage || "Your session has expired. Please sign in again.",
        401,
      );
    }
    if (response.status === 403) {
      throw new ProfileApiError(
        backendMessage ||
          "You do not have permission to review seller applications.",
        403,
      );
    }
    if (response.status >= 500) {
      throw new ProfileApiError(
        backendMessage ||
          "Something went wrong on the server. Please try again.",
        response.status,
      );
    }
    throw new ProfileApiError(
      backendMessage ||
        "Unable to review seller application. Please try again.",
      response.status,
    );
  }

  const parsed = body as ReviewedSellerApplicationResponse | null;
  if (!parsed || parsed.success !== true || !parsed.data) {
    throw new ProfileApiError(
      "The server returned an unexpected seller application response. Please try again.",
      response.status,
    );
  }

  return parsed.data;
}

export interface CheckoutShippingAddress {
  line1: string;
  city: string;
  country: string;
}

export interface CreateOrderPayload {
  listingId: string;
  shippingAddress: CheckoutShippingAddress;
}

export interface OrderRecord {
  _id: string;
  buyerId: string;
  sellerId: string;
  listingId: string;
  amount: number;
  status: string;
  paymentStatus: string;
  shippingAddress: CheckoutShippingAddress;
  createdAt: string;
}

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "refunded";

export type OrderPaymentStatus = "unpaid" | "paid" | "failed" | "refunded";

export interface OrderListingSummary {
  _id: string;
  title: string;
  price: number;
  images: string[];
  status: string;
}

export interface OrderListItem {
  _id: string;
  buyerId: string;
  sellerId: string;
  listingId: OrderListingSummary | null;
  amount: number;
  status: OrderStatus;
  paymentStatus: OrderPaymentStatus;
  shippingAddress: CheckoutShippingAddress;
  createdAt: string;
}

export interface OrdersListResult {
  orders: OrderListItem[];
  total: number;
  page: number;
  totalPages: number;
}

export interface MyOrdersQueryParams {
  status?: OrderStatus;
  page?: number;
  limit?: number;
}

export interface OrderPartySummary {
  _id: string;
  name: string;
  email: string;
}

export interface OrderDetailListing {
  _id: string;
  title: string;
  price: number;
  images: string[];
  status: string;
  description?: string;
  categoryId?: string;
  condition?: string;
  location?: string;
}

export interface OrderDetail {
  _id: string;
  buyerId: OrderPartySummary | string | null;
  sellerId: OrderPartySummary | string | null;
  listingId: OrderDetailListing | null;
  amount: number;
  status: OrderStatus;
  paymentStatus: OrderPaymentStatus;
  shippingAddress: CheckoutShippingAddress;
  createdAt: string;
  updatedAt: string;
}

export interface SalesOrderListItem {
  _id: string;
  buyerId: OrderPartySummary | string | null;
  sellerId: string;
  listingId: OrderListingSummary | null;
  amount: number;
  status: OrderStatus;
  paymentStatus: OrderPaymentStatus;
  shippingAddress: CheckoutShippingAddress;
  createdAt: string;
}

export interface SalesOrdersListResult {
  orders: SalesOrderListItem[];
  total: number;
  page: number;
  totalPages: number;
}

export interface SalesOrdersQueryParams {
  status?: OrderStatus;
  page?: number;
  limit?: number;
}

export interface AdminOrderListItem {
  _id: string;
  buyerId: OrderPartySummary | string | null;
  sellerId: OrderPartySummary | string | null;
  listingId: OrderListingSummary | null;
  amount: number;
  status: OrderStatus;
  paymentStatus: OrderPaymentStatus;
  shippingAddress: CheckoutShippingAddress;
  createdAt: string;
  updatedAt?: string;
}

export interface AdminOrdersListResult {
  orders: AdminOrderListItem[];
  total: number;
  page: number;
  totalPages: number;
}

export interface AdminOrdersQueryParams {
  search?: string;
  status?: OrderStatus;
  paymentStatus?: OrderPaymentStatus;
  from?: string;
  to?: string;
  page?: number;
  limit?: number;
}

interface AdminOrdersListResponse {
  success: boolean;
  message?: string;
  data?: AdminOrdersListResult;
}

export type PaymentStatus = "pending" | "paid" | "failed" | "refunded";

export interface AdminPaymentOrderSummary {
  _id: string;
  buyerId?: OrderPartySummary | string | null;
  sellerId?: OrderPartySummary | string | null;
  listingId?: OrderListingSummary | null;
  status?: OrderStatus;
  paymentStatus?: OrderPaymentStatus;
  amount?: number;
}

export interface AdminPaymentListItem {
  _id: string;
  orderId: AdminPaymentOrderSummary | string | null;
  transactionId: string;
  amount: number;
  method: string;
  status: PaymentStatus;
  createdAt: string;
}

export interface AdminPaymentsListResult {
  payments: AdminPaymentListItem[];
  total: number;
  page: number;
  totalPages: number;
}

export interface AdminPaymentsQueryParams {
  search?: string;
  status?: PaymentStatus;
  from?: string;
  to?: string;
  page?: number;
  limit?: number;
}

interface AdminPaymentsListResponse {
  success: boolean;
  message?: string;
  data?: AdminPaymentsListResult;
}

export interface PaymentListingSummary {
  _id: string;
  title: string;
  images: string[];
}

export interface PaymentHistoryOrderSummary {
  _id: string;
  buyerId?: OrderPartySummary | string | null;
  listingId?: PaymentListingSummary | null;
  status?: OrderStatus;
  paymentStatus?: OrderPaymentStatus;
  amount?: number;
  createdAt?: string;
}

export interface PaymentHistoryListItem {
  _id: string;
  orderId: PaymentHistoryOrderSummary | string | null;
  transactionId: string;
  amount: number;
  method: string;
  status: PaymentStatus;
  createdAt: string;
}

interface PaymentHistoryListResponse {
  success: boolean;
  message?: string;
  data?: PaymentHistoryListItem[];
}

interface RefundPaymentResponse {
  success: boolean;
  message?: string;
}

interface SalesOrdersListResponse {
  success: boolean;
  message?: string;
  data?: SalesOrdersListResult;
}

interface OrdersListResponse {
  success: boolean;
  message?: string;
  data?: OrdersListResult;
}

interface OrderDetailResponse {
  success: boolean;
  message?: string;
  data?: OrderDetail | null;
}

interface OrderStatusUpdateResponse {
  success: boolean;
  message?: string;
}

interface CreateOrderResponse {
  success: boolean;
  message?: string;
  data?: OrderRecord;
}

export interface CreateCheckoutSessionPayload {
  orderId: string;
}

export interface CreateCheckoutSessionResult {
  checkoutUrl: string;
  sessionId: string;
}

interface CreateCheckoutSessionResponse {
  success: boolean;
  message?: string;
  data?: CreateCheckoutSessionResult;
}

export interface CheckoutSessionStatus {
  sessionId: string;
  status: string | null;
  paymentStatus: string;
  customerEmail: string | null;
  amountTotal: number | null;
  currency: string | null;
  listingId: string | null;
  listingTitle: string | null;
}

interface CheckoutSessionStatusResponse {
  success: boolean;
  message?: string;
  data?: CheckoutSessionStatus;
}

export async function createOrder(
  payload: CreateOrderPayload,
  token: string,
): Promise<OrderRecord> {
  let response: Response;
  try {
    response = await fetch(`${getApiBaseUrl()}${ORDERS_PATH}`, {
      method: "POST",
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error(
      "Unable to reach the server to create your order. Please try again.",
    );
  }

  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  const backendMessage = getBackendErrorMessage(body);

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error(
        backendMessage || "Your session has expired. Please sign in again.",
      );
    }
    throw new Error(
      backendMessage || `Unable to create order (status ${response.status}).`,
    );
  }

  const parsed = body as CreateOrderResponse | null;
  if (!parsed || parsed.success !== true || !parsed.data?._id) {
    throw new Error("The server returned an unexpected order response.");
  }

  return parsed.data;
}

export async function createCheckoutSession(
  payload: CreateCheckoutSessionPayload,
  token: string,
): Promise<CreateCheckoutSessionResult> {
  let response: Response;
  try {
    response = await fetch(
      `${getApiBaseUrl()}${PAYMENTS_PATH}/create-checkout-session`,
      {
        method: "POST",
        cache: "no-store",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      },
    );
  } catch {
    throw new Error(
      "Unable to reach the payment server. Please check your connection and try again.",
    );
  }

  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  const backendMessage = getBackendErrorMessage(body);

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error(
        backendMessage || "Your session has expired. Please sign in again.",
      );
    }
    throw new Error(
      backendMessage ||
        `Unable to start Stripe checkout (status ${response.status}).`,
    );
  }

  const parsed = body as CreateCheckoutSessionResponse | null;
  if (
    !parsed ||
    parsed.success !== true ||
    !parsed.data?.checkoutUrl ||
    !parsed.data?.sessionId
  ) {
    throw new Error(
      "The server returned an unexpected checkout session response.",
    );
  }

  return parsed.data;
}

export async function getCheckoutSessionStatus(
  sessionId: string,
  token: string,
): Promise<CheckoutSessionStatus> {
  let response: Response;
  try {
    response = await fetch(
      `${getApiBaseUrl()}${PAYMENTS_PATH}/checkout-session/${encodeURIComponent(sessionId)}`,
      {
        cache: "no-store",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );
  } catch {
    throw new Error(
      "Unable to verify your payment session. Please try again.",
    );
  }

  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  const backendMessage = getBackendErrorMessage(body);

  if (!response.ok) {
    throw new Error(
      backendMessage ||
        `Unable to verify checkout session (status ${response.status}).`,
    );
  }

  const parsed = body as CheckoutSessionStatusResponse | null;
  if (!parsed || parsed.success !== true || !parsed.data?.sessionId) {
    throw new Error(
      "The server returned an unexpected checkout session status.",
    );
  }

  return parsed.data;
}

export async function getMyOrders(
  params: MyOrdersQueryParams,
  token: string,
): Promise<OrdersListResult> {
  const queryParams = new URLSearchParams();

  appendParam(queryParams, "status", params.status);
  appendParam(queryParams, "page", params.page);
  appendParam(queryParams, "limit", params.limit);

  const queryString = queryParams.toString();
  const requestUrl = queryString
    ? `${getApiBaseUrl()}${ORDERS_PATH}/my?${queryString}`
    : `${getApiBaseUrl()}${ORDERS_PATH}/my`;

  let response: Response;
  try {
    response = await fetch(requestUrl, {
      cache: "no-store",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  } catch {
    throw new Error(
      "Unable to reach the server. Please check your connection and try again.",
    );
  }

  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  const backendMessage = getBackendErrorMessage(body);

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error(
        backendMessage || "Your session has expired. Please sign in again.",
      );
    }
    if (response.status === 403) {
      throw new Error(
        backendMessage || "You do not have permission to view your orders.",
      );
    }
    if (response.status >= 500) {
      throw new Error(
        backendMessage ||
          "Something went wrong on the server. Please try again.",
      );
    }
    throw new Error(
      backendMessage ||
        `My orders request failed with status ${response.status}`,
    );
  }

  const parsed = body as OrdersListResponse | null;

  if (
    !parsed ||
    !parsed.success ||
    !parsed.data ||
    !Array.isArray(parsed.data.orders) ||
    typeof parsed.data.total !== "number" ||
    typeof parsed.data.page !== "number" ||
    typeof parsed.data.totalPages !== "number"
  ) {
    throw new Error("My orders response was not in the expected format");
  }

  return parsed.data;
}

export async function getSellerOrders(
  params: SalesOrdersQueryParams,
  token: string,
): Promise<SalesOrdersListResult> {
  const queryParams = new URLSearchParams();

  appendParam(queryParams, "status", params.status);
  appendParam(queryParams, "page", params.page);
  appendParam(queryParams, "limit", params.limit);

  const queryString = queryParams.toString();
  const requestUrl = queryString
    ? `${getApiBaseUrl()}${ORDERS_PATH}/sales?${queryString}`
    : `${getApiBaseUrl()}${ORDERS_PATH}/sales`;

  let response: Response;
  try {
    response = await fetch(requestUrl, {
      cache: "no-store",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  } catch {
    throw new Error(
      "Unable to reach the server. Please check your connection and try again.",
    );
  }

  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  const backendMessage = getBackendErrorMessage(body);

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error(
        backendMessage || "Your session has expired. Please sign in again.",
      );
    }
    if (response.status === 403) {
      throw new Error(
        backendMessage || "You do not have permission to view your sales orders.",
      );
    }
    if (response.status >= 500) {
      throw new Error(
        backendMessage ||
          "Something went wrong on the server. Please try again.",
      );
    }
    throw new Error(
      backendMessage ||
        `Sales orders request failed with status ${response.status}`,
    );
  }

  const parsed = body as SalesOrdersListResponse | null;

  if (
    !parsed ||
    !parsed.success ||
    !parsed.data ||
    !Array.isArray(parsed.data.orders) ||
    typeof parsed.data.total !== "number" ||
    typeof parsed.data.page !== "number" ||
    typeof parsed.data.totalPages !== "number"
  ) {
    throw new Error("Sales orders response was not in the expected format");
  }

  return parsed.data;
}

export async function getAdminSellerSales(
  sellerId: string,
  params: SalesOrdersQueryParams,
  token: string,
): Promise<SalesOrdersListResult> {
  const queryParams = new URLSearchParams();

  appendParam(queryParams, "status", params.status);
  appendParam(queryParams, "page", params.page);
  appendParam(queryParams, "limit", params.limit);

  const queryString = queryParams.toString();
  const requestUrl = queryString
    ? `${getApiBaseUrl()}${ORDERS_PATH}/seller/${encodeURIComponent(sellerId)}?${queryString}`
    : `${getApiBaseUrl()}${ORDERS_PATH}/seller/${encodeURIComponent(sellerId)}`;

  let response: Response;
  try {
    response = await fetch(requestUrl, {
      cache: "no-store",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  } catch {
    throw new Error(
      "Unable to reach the server. Please check your connection and try again.",
    );
  }

  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  const backendMessage = getBackendErrorMessage(body);

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error(
        backendMessage || "Your session has expired. Please sign in again.",
      );
    }
    if (response.status === 403) {
      throw new Error(
        backendMessage ||
          "You do not have permission to view this seller's sales.",
      );
    }
    if (response.status === 404) {
      throw new Error(backendMessage || "Seller not found.");
    }
    if (response.status >= 500) {
      throw new Error(
        backendMessage ||
          "Something went wrong on the server. Please try again.",
      );
    }
    throw new Error(
      backendMessage ||
        `Seller sales request failed with status ${response.status}`,
    );
  }

  const parsed = body as SalesOrdersListResponse | null;

  if (
    !parsed ||
    !parsed.success ||
    !parsed.data ||
    !Array.isArray(parsed.data.orders) ||
    typeof parsed.data.total !== "number" ||
    typeof parsed.data.page !== "number" ||
    typeof parsed.data.totalPages !== "number"
  ) {
    throw new Error("Seller sales response was not in the expected format");
  }

  return parsed.data;
}

export async function getAdminOrders(
  params: AdminOrdersQueryParams,
  token: string,
): Promise<AdminOrdersListResult> {
  const queryParams = new URLSearchParams();

  appendParam(queryParams, "search", params.search);
  appendParam(queryParams, "status", params.status);
  appendParam(queryParams, "paymentStatus", params.paymentStatus);
  appendParam(queryParams, "from", params.from);
  appendParam(queryParams, "to", params.to);
  appendParam(queryParams, "page", params.page);
  appendParam(queryParams, "limit", params.limit);

  const queryString = queryParams.toString();
  const requestUrl = queryString
    ? `${getApiBaseUrl()}${ORDERS_PATH}?${queryString}`
    : `${getApiBaseUrl()}${ORDERS_PATH}`;

  let response: Response;
  try {
    response = await fetch(requestUrl, {
      cache: "no-store",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  } catch {
    throw new Error(
      "Unable to reach the server. Please check your connection and try again.",
    );
  }

  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  const backendMessage = getBackendErrorMessage(body);

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error(
        backendMessage || "Your session has expired. Please sign in again.",
      );
    }
    if (response.status === 403) {
      throw new Error(
        backendMessage ||
          "You do not have permission to access admin orders.",
      );
    }
    if (response.status >= 500) {
      throw new Error(
        backendMessage ||
          "Something went wrong on the server. Please try again.",
      );
    }
    throw new Error(
      backendMessage ||
        `Admin orders request failed with status ${response.status}`,
    );
  }

  const parsed = body as AdminOrdersListResponse | null;

  if (
    !parsed ||
    !parsed.success ||
    !parsed.data ||
    !Array.isArray(parsed.data.orders) ||
    typeof parsed.data.total !== "number" ||
    typeof parsed.data.page !== "number" ||
    typeof parsed.data.totalPages !== "number"
  ) {
    throw new Error("Admin orders response was not in the expected format");
  }

  return parsed.data;
}

export async function getAdminPayments(
  params: AdminPaymentsQueryParams,
  token: string,
): Promise<AdminPaymentsListResult> {
  const queryParams = new URLSearchParams();

  appendParam(queryParams, "search", params.search);
  appendParam(queryParams, "status", params.status);
  appendParam(queryParams, "from", params.from);
  appendParam(queryParams, "to", params.to);
  appendParam(queryParams, "page", params.page);
  appendParam(queryParams, "limit", params.limit);

  const queryString = queryParams.toString();
  const requestUrl = queryString
    ? `${getApiBaseUrl()}${PAYMENTS_PATH}?${queryString}`
    : `${getApiBaseUrl()}${PAYMENTS_PATH}`;

  let response: Response;
  try {
    response = await fetch(requestUrl, {
      cache: "no-store",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  } catch {
    throw new Error(
      "Unable to reach the server. Please check your connection and try again.",
    );
  }

  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  const backendMessage = getBackendErrorMessage(body);

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error(
        backendMessage || "Your session has expired. Please sign in again.",
      );
    }
    if (response.status === 403) {
      throw new Error(
        backendMessage ||
          "You do not have permission to access admin payments.",
      );
    }
    if (response.status >= 500) {
      throw new Error(
        backendMessage ||
          "Something went wrong on the server. Please try again.",
      );
    }
    throw new Error(
      backendMessage ||
        `Admin payments request failed with status ${response.status}`,
    );
  }

  const parsed = body as AdminPaymentsListResponse | null;

  if (
    !parsed ||
    !parsed.success ||
    !parsed.data ||
    !Array.isArray(parsed.data.payments) ||
    typeof parsed.data.total !== "number" ||
    typeof parsed.data.page !== "number" ||
    typeof parsed.data.totalPages !== "number"
  ) {
    throw new Error("Admin payments response was not in the expected format");
  }

  return parsed.data;
}

async function getPaymentHistory(
  path: "my" | "sales",
  token: string,
): Promise<PaymentHistoryListItem[]> {
  let response: Response;
  try {
    response = await fetch(`${getApiBaseUrl()}${PAYMENTS_PATH}/${path}`, {
      cache: "no-store",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  } catch {
    throw new Error(
      "Unable to reach the server. Please check your connection and try again.",
    );
  }

  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  const backendMessage = getBackendErrorMessage(body);

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error(
        backendMessage || "Your session has expired. Please sign in again.",
      );
    }
    if (response.status === 403) {
      throw new Error(
        backendMessage ||
          "You do not have permission to view this payment history.",
      );
    }
    if (response.status >= 500) {
      throw new Error(
        backendMessage ||
          "Something went wrong on the server. Please try again.",
      );
    }
    throw new Error(
      backendMessage ||
        `Payment history request failed with status ${response.status}`,
    );
  }

  const parsed = body as PaymentHistoryListResponse | null;

  if (!parsed || parsed.success !== true || !Array.isArray(parsed.data)) {
    throw new Error("Payment history response was not in the expected format");
  }

  return parsed.data;
}

export async function getMyPayments(
  token: string,
): Promise<PaymentHistoryListItem[]> {
  return getPaymentHistory("my", token);
}

export async function getSellerPayments(
  token: string,
): Promise<PaymentHistoryListItem[]> {
  return getPaymentHistory("sales", token);
}

export async function refundPayment(
  paymentId: string,
  token: string,
): Promise<void> {
  if (!paymentId) {
    throw new Error("Payment ID is required");
  }

  let response: Response;
  try {
    response = await fetch(
      `${getApiBaseUrl()}${PAYMENTS_PATH}/${encodeURIComponent(paymentId)}/refund`,
      {
        method: "POST",
        cache: "no-store",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );
  } catch {
    throw new Error(
      "Unable to reach the server. Please check your connection and try again.",
    );
  }

  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  const backendMessage = getBackendErrorMessage(body);

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error(
        backendMessage || "Your session has expired. Please sign in again.",
      );
    }
    if (response.status === 403) {
      throw new Error(
        backendMessage || "You do not have permission to refund payments.",
      );
    }
    if (response.status === 404) {
      throw new Error(backendMessage || "Payment record not found.");
    }
    if (response.status === 400) {
      throw new Error(
        backendMessage || "This payment is not in a refundable state.",
      );
    }
    if (response.status >= 500) {
      throw new Error(
        backendMessage ||
          "The refund could not be completed. Please try again.",
      );
    }
    throw new Error(
      backendMessage ||
        `Refund request failed with status ${response.status}`,
    );
  }

  const parsed = body as RefundPaymentResponse | null;
  if (!parsed || parsed.success !== true) {
    throw new Error("Refund response was not in the expected format");
  }
}

export async function markOrderAsShipped(
  orderId: string,
  token: string,
): Promise<void> {
  if (!orderId) {
    throw new Error("Order ID is required");
  }

  let response: Response;
  try {
    response = await fetch(
      `${getApiBaseUrl()}${ORDERS_PATH}/${encodeURIComponent(orderId)}/status`,
      {
        method: "PATCH",
        cache: "no-store",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: "shipped" }),
      },
    );
  } catch {
    throw new Error(
      "Unable to reach the server. Please check your connection and try again.",
    );
  }

  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  const backendMessage = getBackendErrorMessage(body);

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error(
        backendMessage || "Your session has expired. Please sign in again.",
      );
    }
    if (response.status === 403) {
      throw new Error(
        backendMessage ||
          "You do not have permission to mark this order as shipped.",
      );
    }
    if (response.status === 404) {
      throw new Error(backendMessage || "Order not found.");
    }
    if (response.status === 400) {
      throw new Error(
        backendMessage || "This order cannot be marked as shipped.",
      );
    }
    if (response.status >= 500) {
      throw new Error(
        backendMessage ||
          "Something went wrong on the server. Please try again.",
      );
    }
    throw new Error(
      backendMessage ||
        `Order status update failed with status ${response.status}`,
    );
  }

  const parsed = body as OrderStatusUpdateResponse | null;
  if (!parsed || parsed.success !== true) {
    throw new Error(
      "Order status update response was not in the expected format",
    );
  }
}

export async function markOrderAsDelivered(
  orderId: string,
  token: string,
): Promise<void> {
  if (!orderId) {
    throw new Error("Order ID is required");
  }

  let response: Response;
  try {
    response = await fetch(
      `${getApiBaseUrl()}${ORDERS_PATH}/${encodeURIComponent(orderId)}/status`,
      {
        method: "PATCH",
        cache: "no-store",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: "delivered" }),
      },
    );
  } catch {
    throw new Error(
      "Unable to reach the server. Please check your connection and try again.",
    );
  }

  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  const backendMessage = getBackendErrorMessage(body);

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error(
        backendMessage || "Your session has expired. Please sign in again.",
      );
    }
    if (response.status === 403) {
      throw new Error(
        backendMessage ||
          "You do not have permission to mark this order as delivered.",
      );
    }
    if (response.status === 404) {
      throw new Error(backendMessage || "Order not found.");
    }
    if (response.status === 400) {
      throw new Error(
        backendMessage || "This order cannot be marked as delivered.",
      );
    }
    if (response.status >= 500) {
      throw new Error(
        backendMessage ||
          "Something went wrong on the server. Please try again.",
      );
    }
    throw new Error(
      backendMessage ||
        `Order status update failed with status ${response.status}`,
    );
  }

  const parsed = body as OrderStatusUpdateResponse | null;
  if (!parsed || parsed.success !== true) {
    throw new Error(
      "Order status update response was not in the expected format",
    );
  }
}

export async function cancelOrder(
  orderId: string,
  token: string,
): Promise<void> {
  if (!orderId) {
    throw new Error("Order ID is required");
  }

  let response: Response;
  try {
    response = await fetch(
      `${getApiBaseUrl()}${ORDERS_PATH}/${encodeURIComponent(orderId)}/status`,
      {
        method: "PATCH",
        cache: "no-store",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: "cancelled" }),
      },
    );
  } catch {
    throw new Error(
      "Unable to reach the server. Please check your connection and try again.",
    );
  }

  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  const backendMessage = getBackendErrorMessage(body);

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error(
        backendMessage || "Your session has expired. Please sign in again.",
      );
    }
    if (response.status === 403) {
      throw new Error(
        backendMessage || "You do not have permission to cancel this order.",
      );
    }
    if (response.status === 404) {
      throw new Error(backendMessage || "Order not found.");
    }
    if (response.status === 400) {
      throw new Error(backendMessage || "This order cannot be cancelled.");
    }
    if (response.status >= 500) {
      throw new Error(
        backendMessage ||
          "Something went wrong on the server. Please try again.",
      );
    }
    throw new Error(
      backendMessage ||
        `Order cancellation failed with status ${response.status}`,
    );
  }

  const parsed = body as OrderStatusUpdateResponse | null;
  if (!parsed || parsed.success !== true) {
    throw new Error(
      "Order cancellation response was not in the expected format",
    );
  }
}

export async function getOrderById(
  orderId: string,
  token: string,
): Promise<OrderDetail | null> {
  if (!orderId) {
    throw new Error("Order ID is required");
  }

  let response: Response;
  try {
    response = await fetch(
      `${getApiBaseUrl()}${ORDERS_PATH}/${encodeURIComponent(orderId)}`,
      {
        cache: "no-store",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );
  } catch {
    throw new Error(
      "Unable to reach the server. Please check your connection and try again.",
    );
  }

  if (response.status === 400 || response.status === 404) {
    return null;
  }

  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  const backendMessage = getBackendErrorMessage(body);

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error(
        backendMessage || "Your session has expired. Please sign in again.",
      );
    }
    if (response.status === 403) {
      throw new Error(
        backendMessage || "You do not have permission to view this order.",
      );
    }
    if (response.status >= 500) {
      throw new Error(
        backendMessage ||
          "Something went wrong on the server. Please try again.",
      );
    }
    throw new Error(
      backendMessage ||
        `Order details request failed with status ${response.status}`,
    );
  }

  const parsed = body as OrderDetailResponse | null;

  if (
    !parsed ||
    !parsed.success ||
    !parsed.data ||
    typeof parsed.data._id !== "string"
  ) {
    throw new Error("Order details response was not in the expected format");
  }

  return parsed.data;
}

export interface CreateReviewPayload {
  orderId: string;
  rating: number;
  comment: string;
}

export interface ReviewRecord {
  _id: string;
  orderId: string;
  reviewerId: string;
  sellerId: string;
  listingId: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export class ReviewApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ReviewApiError";
    this.status = status;
  }
}

interface CreateReviewResponse {
  success: boolean;
  message?: string;
  data?: ReviewRecord;
}

interface MyReviewsResponse {
  success: boolean;
  message?: string;
  data?: ReviewRecord[];
}

export async function submitReview(
  payload: CreateReviewPayload,
  token: string,
): Promise<ReviewRecord> {
  const orderId = payload.orderId.trim();
  const comment = payload.comment.trim();

  if (!orderId) {
    throw new Error("Order ID is required");
  }
  if (
    !Number.isInteger(payload.rating) ||
    payload.rating < 1 ||
    payload.rating > 5
  ) {
    throw new Error("Rating must be an integer between 1 and 5");
  }
  if (!comment) {
    throw new Error("Comment is required");
  }

  let response: Response;
  try {
    response = await fetch(`${getApiBaseUrl()}${REVIEWS_PATH}`, {
      method: "POST",
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        orderId,
        rating: payload.rating,
        comment,
      }),
    });
  } catch {
    throw new Error(
      "Unable to reach the server. Please check your connection and try again.",
    );
  }

  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  const backendMessage = getBackendErrorMessage(body);

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error(
        backendMessage || "Your session has expired. Please sign in again.",
      );
    }
    if (response.status === 403) {
      throw new Error(
        backendMessage ||
          "You can only submit a review for your own delivered orders.",
      );
    }
    if (response.status === 404) {
      throw new Error(backendMessage || "Order not found.");
    }
    if (response.status === 400) {
      throw new Error(
        backendMessage ||
          "Unable to submit your review. Please check your input and try again.",
      );
    }
    if (response.status === 409) {
      throw new ReviewApiError(
        backendMessage ||
          "You have already submitted a review for this order.",
        response.status,
      );
    }
    if (response.status >= 500) {
      throw new Error(
        backendMessage ||
          "Something went wrong on the server. Please try again.",
      );
    }
    throw new Error(
      backendMessage ||
        `Review submission failed with status ${response.status}`,
    );
  }

  const parsed = body as CreateReviewResponse | null;
  if (
    !parsed ||
    !parsed.success ||
    !parsed.data ||
    typeof parsed.data._id !== "string"
  ) {
    throw new Error(
      "Review submission response was not in the expected format",
    );
  }

  return parsed.data;
}

export async function getMyReviews(token: string): Promise<ReviewRecord[]> {
  let response: Response;
  try {
    response = await fetch(`${getApiBaseUrl()}${REVIEWS_PATH}/my`, {
      cache: "no-store",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  } catch {
    throw new Error(
      "Unable to reach the server. Please check your connection and try again.",
    );
  }

  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  const backendMessage = getBackendErrorMessage(body);

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error(
        backendMessage || "Your session has expired. Please sign in again.",
      );
    }
    if (response.status >= 500) {
      throw new Error(
        backendMessage ||
          "Something went wrong on the server. Please try again.",
      );
    }
    throw new Error(
      backendMessage ||
        `Reviews request failed with status ${response.status}`,
    );
  }

  const parsed = body as MyReviewsResponse | null;
  if (!parsed || !parsed.success || !Array.isArray(parsed.data)) {
    throw new Error("Reviews response was not in the expected format");
  }

  return parsed.data;
}

interface SellerReviewsResponse {
  success: boolean;
  message?: string;
  data?: ReviewRecord[];
}

export async function getSellerReviews(
  sellerId: string,
): Promise<ReviewRecord[]> {
  const trimmedSellerId = sellerId.trim();
  if (!trimmedSellerId) {
    throw new Error("Seller ID is required");
  }

  let response: Response;
  try {
    response = await fetch(
      `${getApiBaseUrl()}${REVIEWS_PATH}/seller/${encodeURIComponent(trimmedSellerId)}`,
      {
        cache: "no-store",
      },
    );
  } catch {
    throw new Error(
      "Unable to reach the server. Please check your connection and try again.",
    );
  }

  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  const backendMessage = getBackendErrorMessage(body);

  if (!response.ok) {
    if (response.status === 400) {
      throw new Error(backendMessage || "Seller ID is invalid.");
    }
    if (response.status >= 500) {
      throw new Error(
        backendMessage ||
          "Something went wrong on the server. Please try again.",
      );
    }
    throw new Error(
      backendMessage ||
        `Seller reviews request failed with status ${response.status}`,
    );
  }

  const parsed = body as SellerReviewsResponse | null;
  if (!parsed || !parsed.success || !Array.isArray(parsed.data)) {
    throw new Error("Seller reviews response was not in the expected format");
  }

  return parsed.data;
}

export interface PublicTestimonialsQueryParams {
  page?: number;
  limit?: number;
}

export interface PublicTestimonialsResult {
  reviews: PublicReview[];
  total: number;
  page: number;
  totalPages: number;
}

interface PublicTestimonialsResponse {
  success: boolean;
  message?: string;
  data?: {
    reviews?: PublicReview[];
    total?: number;
    page?: number;
    totalPages?: number;
  };
}

export async function getPublicTestimonials(
  params: PublicTestimonialsQueryParams = {},
): Promise<PublicReview[]> {
  const queryParams = new URLSearchParams();
  
  if (params.page !== undefined) {
    queryParams.set("page", String(params.page));
  }
  if (params.limit !== undefined) {
    queryParams.set("limit", String(params.limit));
  }

  const queryString = queryParams.toString();
  const requestUrl = queryString
    ? `${getApiBaseUrl()}${REVIEWS_PATH}/testimonials?${queryString}`
    : `${getApiBaseUrl()}${REVIEWS_PATH}/testimonials`;

  let response: Response;
  try {
    response = await fetch(requestUrl, {
      cache: "no-store",
    });
  } catch {
    throw new Error(
      "Unable to reach the server. Please check your connection and try again.",
    );
  }

  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  const backendMessage = getBackendErrorMessage(body);

  if (!response.ok) {
    if (response.status >= 500) {
      throw new Error(
        backendMessage ||
          "Something went wrong on the server. Please try again.",
      );
    }
    throw new Error(
      backendMessage ||
        `Testimonials request failed with status ${response.status}`,
    );
  }

  const parsed = body as PublicTestimonialsResponse | null;
  if (!parsed || !parsed.success || !parsed.data || !Array.isArray(parsed.data.reviews)) {
    throw new Error("Testimonials response was not in the expected format");
  }

  return parsed.data.reviews;
}

export interface AdminReviewsQueryParams {
  page?: number;
  limit?: number;
}

export interface AdminReviewsListResult {
  reviews: ReviewRecord[];
  total: number;
  page: number;
  totalPages: number;
}

interface AdminReviewsResponse {
  success: boolean;
  message?: string;
  data?: {
    reviews?: ReviewRecord[];
    total?: number;
    page?: number;
    totalPages?: number;
  };
}

export async function getAdminReviews(
  params: AdminReviewsQueryParams,
  token: string,
): Promise<AdminReviewsListResult> {
  const queryParams = new URLSearchParams();

  appendParam(queryParams, "page", params.page);
  appendParam(queryParams, "limit", params.limit);

  const queryString = queryParams.toString();
  const requestUrl = queryString
    ? `${getApiBaseUrl()}${REVIEWS_PATH}?${queryString}`
    : `${getApiBaseUrl()}${REVIEWS_PATH}`;

  let response: Response;
  try {
    response = await fetch(requestUrl, {
      cache: "no-store",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  } catch {
    throw new Error(
      "Unable to reach the server. Please check your connection and try again.",
    );
  }

  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  const backendMessage = getBackendErrorMessage(body);

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error(
        backendMessage || "Your session has expired. Please sign in again.",
      );
    }
    if (response.status === 403) {
      throw new Error(
        backendMessage ||
          "You do not have permission to view platform reviews.",
      );
    }
    if (response.status >= 500) {
      throw new Error(
        backendMessage ||
          "Something went wrong on the server. Please try again.",
      );
    }
    throw new Error(
      backendMessage ||
        `Reviews request failed with status ${response.status}`,
    );
  }

  const parsed = body as AdminReviewsResponse | null;

  if (
    !parsed ||
    !parsed.success ||
    !parsed.data ||
    !Array.isArray(parsed.data.reviews) ||
    typeof parsed.data.total !== "number" ||
    typeof parsed.data.page !== "number" ||
    typeof parsed.data.totalPages !== "number"
  ) {
    throw new Error("Reviews response was not in the expected format");
  }

  return {
    reviews: parsed.data.reviews,
    total: parsed.data.total,
    page: parsed.data.page,
    totalPages: parsed.data.totalPages,
  };
}

export async function deleteReview(
  reviewId: string,
  token: string,
): Promise<void> {
  if (!reviewId) {
    throw new Error("Review ID is required");
  }

  let response: Response;
  try {
    response = await fetch(
      `${getApiBaseUrl()}${REVIEWS_PATH}/${encodeURIComponent(reviewId)}`,
      {
        method: "DELETE",
        cache: "no-store",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );
  } catch {
    throw new Error(
      "Unable to reach the server. Please check your connection and try again.",
    );
  }

  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  const backendMessage = getBackendErrorMessage(body);

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error(
        backendMessage || "Your session has expired. Please sign in again.",
      );
    }
    if (response.status === 403) {
      throw new Error(
        backendMessage ||
          "You do not have permission to delete this review.",
      );
    }
    if (response.status === 404) {
      throw new Error(backendMessage || "Review not found.");
    }
    if (response.status === 400) {
      throw new Error(backendMessage || "This review cannot be deleted.");
    }
    if (response.status >= 500) {
      throw new Error(
        backendMessage ||
          "Something went wrong on the server. Please try again.",
      );
    }
    throw new Error(
      backendMessage || `Review deletion failed with status ${response.status}`,
    );
  }

  if (
    typeof body === "object" &&
    body !== null &&
    "success" in body &&
    (body as { success?: unknown }).success === false
  ) {
    throw new Error(
      backendMessage || "Review deletion was not completed. Please try again.",
    );
  }
}

export async function addToWishlist(
  listingId: string,
  token: string,
): Promise<void> {
  let response: Response;
  try {
    response = await fetch(
      `${getApiBaseUrl()}${WISHLIST_PATH}/${encodeURIComponent(listingId)}`,
      {
        method: "POST",
        cache: "no-store",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );
  } catch {
    throw new Error(
      "Unable to reach the server. Please check your connection and try again.",
    );
  }

  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  const backendMessage = getBackendErrorMessage(body);

  if (!response.ok) {
    if (response.status === 401) {
      throw new ProfileApiError(
        backendMessage || "Your session has expired. Please sign in again.",
        401,
      );
    }
    if (response.status === 404) {
      throw new ProfileApiError(
        backendMessage || "Listing not found.",
        404,
      );
    }
    if (response.status === 409) {
      throw new ProfileApiError(
        backendMessage || "This listing is already in your wishlist.",
        409,
      );
    }
    if (response.status >= 500) {
      throw new ProfileApiError(
        backendMessage ||
          "Something went wrong on the server. Please try again.",
        response.status,
      );
    }
    throw new ProfileApiError(
      backendMessage || `Unable to add to wishlist (status ${response.status}).`,
      response.status,
    );
  }
}

// Wishlist types and APIs
export interface WishlistListingItem {
  _id: string;
  title: string;
  price: number;
  images: string[];
  condition: string;
  location: string;
  status: string;
  category: string | null;
}

interface WishlistResponse {
  success: boolean;
  message?: string;
  data?: {
    wishlist?: WishlistListingItem[];
  };
}

export async function getWishlist(
  token: string,
): Promise<WishlistListingItem[]> {
  const response = await fetch(`${getApiBaseUrl()}${WISHLIST_PATH}`, {
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error("Your session has expired. Please sign in again.");
    }
    if (response.status === 403) {
      throw new Error("You do not have permission to access this resource.");
    }
    throw new Error(
      `Wishlist request failed with status ${response.status}`,
    );
  }

  const body = (await response.json()) as WishlistResponse;

  if (!body.success || !Array.isArray(body.data?.wishlist)) {
    throw new Error("Wishlist response was not in the expected format");
  }

  return body.data.wishlist;
}

export async function removeFromWishlist(
  listingId: string,
  token: string,
): Promise<void> {
  let response: Response;
  try {
    response = await fetch(
      `${getApiBaseUrl()}${WISHLIST_PATH}/${encodeURIComponent(listingId)}`,
      {
        method: "DELETE",
        cache: "no-store",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );
  } catch {
    throw new Error(
      "Unable to reach the server. Please check your connection and try again.",
    );
  }

  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  const backendMessage = getBackendErrorMessage(body);

  if (!response.ok) {
    if (response.status === 401) {
      throw new ProfileApiError(
        backendMessage || "Your session has expired. Please sign in again.",
        401,
      );
    }
    if (response.status === 404) {
      throw new ProfileApiError(
        backendMessage || "This listing is not in your wishlist.",
        404,
      );
    }
    if (response.status >= 500) {
      throw new ProfileApiError(
        backendMessage ||
          "Something went wrong on the server. Please try again.",
        response.status,
      );
    }
    throw new ProfileApiError(
      backendMessage ||
        `Unable to remove from wishlist (status ${response.status}).`,
      response.status,
    );
  }
}

export interface UserOverviewOrderStatusCount {
  status: string;
  count: number;
}

export interface UserOverviewMonthlySpending {
  month: string;
  amount: number;
  orders: number;
}

export interface UserOverviewRecentOrder {
  _id: string;
  listingTitle: string;
  amount: number;
  status: string;
  paymentStatus: string;
  createdAt: string;
}

export interface UserOverviewRecentReview {
  _id: string;
  rating: number;
  comment: string;
  listingTitle: string;
  createdAt: string;
}

export interface UserDashboardOverview {
  totalOrdersPlaced: number;
  totalAmountSpent: number;
  wishlistCount: number;
  completedOrdersCount: number;
  orderStatusDistribution: UserOverviewOrderStatusCount[];
  monthlySpendingTrend: UserOverviewMonthlySpending[];
  recentOrders: UserOverviewRecentOrder[];
  recentReviews: UserOverviewRecentReview[];
}

interface UserDashboardOverviewResponse {
  success?: boolean;
  message?: string;
  data?: UserDashboardOverview;
}

export async function getUserDashboardOverview(
  token: string,
): Promise<UserDashboardOverview> {
  let response: Response;
  try {
    response = await fetch(`${getApiBaseUrl()}${ANALYTICS_PATH}/user`, {
      cache: "no-store",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  } catch {
    throw new Error(
      "Unable to reach the server. Please check your connection and try again.",
    );
  }

  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  const backendMessage = getBackendErrorMessage(body);

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error(
        backendMessage || "Your session has expired. Please sign in again.",
      );
    }
    if (response.status === 403) {
      throw new Error(
        backendMessage || "You do not have permission to view this dashboard.",
      );
    }
    if (response.status >= 500) {
      throw new Error(
        backendMessage ||
          "Something went wrong on the server. Please try again.",
      );
    }
    throw new Error(
      backendMessage ||
        `Dashboard overview request failed with status ${response.status}`,
    );
  }

  const parsed = body as UserDashboardOverviewResponse | null;
  const data = parsed?.data;

  if (
    !parsed?.success ||
    !data ||
    typeof data.totalOrdersPlaced !== "number" ||
    typeof data.totalAmountSpent !== "number" ||
    typeof data.wishlistCount !== "number" ||
    typeof data.completedOrdersCount !== "number" ||
    !Array.isArray(data.orderStatusDistribution) ||
    !Array.isArray(data.monthlySpendingTrend) ||
    !Array.isArray(data.recentOrders) ||
    !Array.isArray(data.recentReviews)
  ) {
    throw new Error(
      "Dashboard overview response was not in the expected format",
    );
  }

  return data;
}

export interface SellerOverviewListingStatusTotals {
  active: number;
  pending: number;
  sold: number;
}

export interface SellerOverviewMonthlyRevenue {
  month: string;
  revenue: number;
  orders: number;
}

export interface SellerOverviewRecentOrder {
  _id: string;
  listingId: string;
  amount: number;
  status: string;
  createdAt: string;
}

export interface SellerDashboardOverview {
  totalListings: SellerOverviewListingStatusTotals;
  totalOrdersReceived: number;
  totalRevenue: number;
  pendingShipments: number;
  monthlyRevenueTrend: SellerOverviewMonthlyRevenue[];
  recentOrders: SellerOverviewRecentOrder[];
}

interface SellerDashboardOverviewResponse {
  success?: boolean;
  message?: string;
  data?: SellerDashboardOverview;
}

export async function getSellerDashboardOverview(
  token: string,
): Promise<SellerDashboardOverview> {
  let response: Response;
  try {
    response = await fetch(`${getApiBaseUrl()}${ANALYTICS_PATH}/seller`, {
      cache: "no-store",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  } catch {
    throw new Error(
      "Unable to reach the server. Please check your connection and try again.",
    );
  }

  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  const backendMessage = getBackendErrorMessage(body);

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error(
        backendMessage || "Your session has expired. Please sign in again.",
      );
    }
    if (response.status === 403) {
      throw new Error(
        backendMessage ||
          "You do not have permission to view the seller dashboard.",
      );
    }
    if (response.status >= 500) {
      throw new Error(
        backendMessage ||
          "Something went wrong on the server. Please try again.",
      );
    }
    throw new Error(
      backendMessage ||
        `Seller dashboard overview request failed with status ${response.status}`,
    );
  }

  const parsed = body as SellerDashboardOverviewResponse | null;
  const data = parsed?.data;

  if (
    !parsed?.success ||
    !data ||
    !data.totalListings ||
    typeof data.totalListings.active !== "number" ||
    typeof data.totalListings.pending !== "number" ||
    typeof data.totalListings.sold !== "number" ||
    typeof data.totalOrdersReceived !== "number" ||
    typeof data.totalRevenue !== "number" ||
    typeof data.pendingShipments !== "number" ||
    !Array.isArray(data.monthlyRevenueTrend) ||
    !Array.isArray(data.recentOrders)
  ) {
    throw new Error(
      "Seller dashboard overview response was not in the expected format",
    );
  }

  return data;
}

export interface AdminOverviewSellerStatusTotals {
  pending: number;
  approved: number;
  rejected: number;
}

export interface AdminOverviewListingStatusTotals {
  active: number;
  pending: number;
  sold: number;
}

export interface AdminOverviewMonthlyListing {
  month: string;
  count: number;
}

export interface AdminOverviewMonthlyOrder {
  month: string;
  count: number;
  revenue: number;
}

export interface AdminOverviewPopularCategory {
  category: string;
  listingCount: number;
}

export interface AdminOverviewMonthlyApplication {
  month: string;
  submitted: number;
  approved: number;
  rejected: number;
}

export interface AdminDashboardOverview {
  totalUsers: number;
  totalSellers: AdminOverviewSellerStatusTotals;
  totalListings: AdminOverviewListingStatusTotals;
  totalOrders: number;
  totalRevenue: number;
  monthlyListingTrend: AdminOverviewMonthlyListing[];
  monthlyOrderTrend: AdminOverviewMonthlyOrder[];
  popularCategories: AdminOverviewPopularCategory[];
  pendingApplicationCount: number;
  monthlyApplicationTrend: AdminOverviewMonthlyApplication[];
}

interface AdminDashboardOverviewResponse {
  success?: boolean;
  message?: string;
  data?: AdminDashboardOverview;
}

export async function getAdminDashboardOverview(
  token: string,
): Promise<AdminDashboardOverview> {
  let response: Response;
  try {
    response = await fetch(`${getApiBaseUrl()}${ANALYTICS_PATH}/admin`, {
      cache: "no-store",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  } catch {
    throw new Error(
      "Unable to reach the server. Please check your connection and try again.",
    );
  }

  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  const backendMessage = getBackendErrorMessage(body);

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error(
        backendMessage || "Your session has expired. Please sign in again.",
      );
    }
    if (response.status === 403) {
      throw new Error(
        backendMessage ||
          "You do not have permission to view the admin dashboard.",
      );
    }
    if (response.status >= 500) {
      throw new Error(
        backendMessage ||
          "Something went wrong on the server. Please try again.",
      );
    }
    throw new Error(
      backendMessage ||
        `Admin dashboard overview request failed with status ${response.status}`,
    );
  }

  const parsed = body as AdminDashboardOverviewResponse | null;
  const data = parsed?.data;

  if (
    !parsed?.success ||
    !data ||
    typeof data.totalUsers !== "number" ||
    !data.totalSellers ||
    typeof data.totalSellers.pending !== "number" ||
    typeof data.totalSellers.approved !== "number" ||
    typeof data.totalSellers.rejected !== "number" ||
    !data.totalListings ||
    typeof data.totalListings.active !== "number" ||
    typeof data.totalListings.pending !== "number" ||
    typeof data.totalListings.sold !== "number" ||
    typeof data.totalOrders !== "number" ||
    typeof data.totalRevenue !== "number" ||
    typeof data.pendingApplicationCount !== "number" ||
    !Array.isArray(data.monthlyListingTrend) ||
    !Array.isArray(data.monthlyOrderTrend) ||
    !Array.isArray(data.popularCategories) ||
    !Array.isArray(data.monthlyApplicationTrend)
  ) {
    throw new Error(
      "Admin dashboard overview response was not in the expected format",
    );
  }

  return data;
}

export type NotificationType =
  | "listing_approved"
  | "listing_rejected"
  | "seller_application_approved"
  | "seller_application_rejected"
  | "order_placed"
  | "payment_success";

export interface NotificationRecord {
  _id: string;
  recipientId: string;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  readAt: string | null;
  metadata: Record<string, unknown> | null;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationListResult {
  notifications: NotificationRecord[];
  unreadCount: number;
}

export interface MarkAllNotificationsReadResult {
  modifiedCount: number;
}

function isNotificationRecord(value: unknown): value is NotificationRecord {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const record = value as Record<string, unknown>;
  return (
    typeof record._id === "string" &&
    typeof record.recipientId === "string" &&
    typeof record.type === "string" &&
    typeof record.title === "string" &&
    typeof record.message === "string" &&
    typeof record.isRead === "boolean" &&
    (record.readAt === null || typeof record.readAt === "string") &&
    (record.metadata === null ||
      (typeof record.metadata === "object" &&
        !Array.isArray(record.metadata))) &&
    typeof record.createdAt === "string" &&
    typeof record.updatedAt === "string"
  );
}

export async function getNotifications(
  token: string,
): Promise<NotificationListResult> {
  let response: Response;
  try {
    response = await fetch(`${getApiBaseUrl()}${NOTIFICATIONS_PATH}`, {
      cache: "no-store",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  } catch {
    throw new Error(
      "Unable to reach the server. Please check your connection and try again.",
    );
  }

  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  const backendMessage = getBackendErrorMessage(body);

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error(
        backendMessage || "Your session has expired. Please sign in again.",
      );
    }
    if (response.status === 403) {
      throw new Error(
        backendMessage || "You do not have permission to view notifications.",
      );
    }
    if (response.status >= 500) {
      throw new Error(
        backendMessage ||
          "Something went wrong on the server. Please try again.",
      );
    }
    throw new Error(
      backendMessage ||
        `Notifications request failed with status ${response.status}`,
    );
  }

  const parsed = body as
    | {
        success?: boolean;
        data?: {
          notifications?: unknown;
          unreadCount?: unknown;
        };
      }
    | null;
  const data = parsed?.data;

  if (
    !parsed?.success ||
    !data ||
    !Array.isArray(data.notifications) ||
    !data.notifications.every(isNotificationRecord) ||
    typeof data.unreadCount !== "number"
  ) {
    throw new Error("Notifications response was not in the expected format");
  }

  return {
    notifications: data.notifications as NotificationRecord[],
    unreadCount: data.unreadCount,
  };
}

export async function markNotificationAsRead(
  notificationId: string,
  token: string,
): Promise<NotificationRecord> {
  let response: Response;
  try {
    response = await fetch(
      `${getApiBaseUrl()}${NOTIFICATIONS_PATH}/${encodeURIComponent(notificationId)}/read`,
      {
        method: "PATCH",
        cache: "no-store",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );
  } catch {
    throw new Error(
      "Unable to reach the server. Please check your connection and try again.",
    );
  }

  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  const backendMessage = getBackendErrorMessage(body);

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error(
        backendMessage || "Your session has expired. Please sign in again.",
      );
    }
    if (response.status === 403) {
      throw new Error(
        backendMessage ||
          "You do not have permission to update this notification.",
      );
    }
    if (response.status === 404) {
      throw new Error(backendMessage || "Notification not found.");
    }
    if (response.status === 400) {
      throw new Error(backendMessage || "Invalid notification ID.");
    }
    if (response.status >= 500) {
      throw new Error(
        backendMessage ||
          "Something went wrong on the server. Please try again.",
      );
    }
    throw new Error(
      backendMessage ||
        `Marking notification as read failed with status ${response.status}`,
    );
  }

  const parsed = body as
    | {
        success?: boolean;
        data?: { notification?: unknown };
      }
    | null;
  const notification = parsed?.data?.notification;

  if (!parsed?.success || !isNotificationRecord(notification)) {
    throw new Error(
      "Mark notification as read response was not in the expected format",
    );
  }

  return notification;
}

export async function markAllNotificationsAsRead(
  token: string,
): Promise<MarkAllNotificationsReadResult> {
  let response: Response;
  try {
    response = await fetch(`${getApiBaseUrl()}${NOTIFICATIONS_PATH}/read-all`, {
      method: "PATCH",
      cache: "no-store",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  } catch {
    throw new Error(
      "Unable to reach the server. Please check your connection and try again.",
    );
  }

  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  const backendMessage = getBackendErrorMessage(body);

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error(
        backendMessage || "Your session has expired. Please sign in again.",
      );
    }
    if (response.status === 403) {
      throw new Error(
        backendMessage ||
          "You do not have permission to update notifications.",
      );
    }
    if (response.status >= 500) {
      throw new Error(
        backendMessage ||
          "Something went wrong on the server. Please try again.",
      );
    }
    throw new Error(
      backendMessage ||
        `Marking all notifications as read failed with status ${response.status}`,
    );
  }

  const parsed = body as
    | {
        success?: boolean;
        data?: { modifiedCount?: unknown };
      }
    | null;

  if (
    !parsed?.success ||
    !parsed.data ||
    typeof parsed.data.modifiedCount !== "number"
  ) {
    throw new Error(
      "Mark all notifications as read response was not in the expected format",
    );
  }

  return { modifiedCount: parsed.data.modifiedCount };
}
