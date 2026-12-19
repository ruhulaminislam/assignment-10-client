"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  AlertTriangleIcon,
  ArrowLeftIcon,
  ImageIcon,
  InfoIcon,
  Loader2Icon,
  PackageOpenIcon,
  PlusIcon,
  RotateCcwIcon,
  Trash2Icon,
} from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import {
  createListing,
  getCategories,
  getMyListings,
  updateListing,
  type ListingCondition,
  type PublicCategory,
  type PublicListing,
  type UpdateListingPayload,
} from "@/lib/api";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";

export type ListingFormMode = "create" | "edit";

const LISTING_CONDITIONS = [
  "new",
  "like-new",
  "used",
  "refurbished",
] as const;

const CONDITION_OPTIONS: Array<{ value: ListingCondition; label: string }> = [
  { value: "new", label: "New" },
  { value: "like-new", label: "Like New" },
  { value: "used", label: "Used" },
  { value: "refurbished", label: "Refurbished" },
];

const LISTING_PAGE_LIMIT = 50;

const listingFormSchema = z.object({
  title: z.string().trim().min(1, "Title is required"),
  description: z.string().trim().min(1, "Description is required"),
  categoryId: z.string().min(1, "Please select a category"),
  condition: z.enum(LISTING_CONDITIONS, {
    message: "Please select a condition",
  }),
  price: z
    .string()
    .trim()
    .min(1, "Price is required")
    .refine((value) => {
      const parsed = Number(value);
      return Number.isFinite(parsed) && parsed > 0;
    }, "Price must be greater than 0"),
  location: z.string().trim().min(1, "Location is required"),
  images: z
    .array(
      z.object({
        url: z
          .string()
          .trim()
          .min(1, "Image URL is required")
          .url("Please enter a valid image URL"),
      }),
    )
    .min(1, "At least one image is required"),
});

type ListingFormValues = z.infer<typeof listingFormSchema>;

async function getAuthToken(): Promise<string> {
  const tokenResponse = (await authClient.$fetch("/token", {
    method: "GET",
  })) as {
    data?: { token?: unknown } | null;
    error?: { status?: number; message?: string } | null;
  };

  const tokenValue = tokenResponse.data?.token;
  if (typeof tokenValue !== "string" || !tokenValue) {
    throw new Error("Your session has expired. Please sign in again.");
  }

  return tokenValue;
}

async function getOwnedListing(
  listingId: string,
  token: string,
): Promise<PublicListing | null> {
  let page = 1;

  while (true) {
    const result = await getMyListings(
      { page, limit: LISTING_PAGE_LIMIT },
      token,
    );
    const match = result.listings.find((listing) => listing._id === listingId);
    if (match) {
      return match;
    }
    if (result.totalPages <= page) {
      return null;
    }
    page += 1;
  }
}

function arraysEqual(a: string[], b: string[]): boolean {
  return (
    a.length === b.length && a.every((value, index) => value === b[index])
  );
}

interface SellerListingFormProps {
  mode: ListingFormMode;
  listingId?: string;
}

export function SellerListingForm({
  mode,
  listingId,
}: SellerListingFormProps): React.JSX.Element {
  const [categories, setCategories] = useState<PublicCategory[]>([]);
  const [listing, setListing] = useState<PublicListing | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadFormData() {
      setIsLoading(true);
      setLoadError(null);
      setNotFound(false);

      if (mode === "edit" && !listingId) {
        if (!cancelled) {
          setNotFound(true);
          setIsLoading(false);
        }
        return;
      }

      try {
        const token = await getAuthToken();

        if (mode === "edit" && listingId) {
          const [loadedCategories, ownedListing] = await Promise.all([
            getCategories(token),
            getOwnedListing(listingId, token),
          ]);

          if (cancelled) {
            return;
          }

          setCategories(loadedCategories);
          if (!ownedListing) {
            setListing(null);
            setNotFound(true);
          } else {
            setListing(ownedListing);
          }
        } else {
          const loadedCategories = await getCategories(token);

          if (cancelled) {
            return;
          }

          setCategories(loadedCategories);
          setListing(null);
        }

        if (!cancelled) {
          setIsLoading(false);
        }
      } catch (err) {
        if (cancelled) {
          return;
        }

        setLoadError(
          err instanceof Error
            ? err.message
            : "Failed to load the listing form. Please try again.",
        );
        setIsLoading(false);
      }
    }

    loadFormData();

    return () => {
      cancelled = true;
    };
  }, [mode, listingId, reloadKey]);

  if (isLoading) {
    return <SellerListingFormSkeleton />;
  }

  if (loadError) {
    return (
      <div
        role="alert"
        className="rounded-xl border border-red-200 bg-red-50 p-8 text-center sm:p-10"
      >
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
          <AlertTriangleIcon
            className="h-6 w-6 text-red-600"
            aria-hidden="true"
          />
        </div>
        <h2
          className="text-lg font-semibold text-[var(--brand-charcoal)]"
          style={{ fontFamily: "var(--font-heading)" }}
        >
          Unable to load the listing form
        </h2>
        <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-[var(--brand-charcoal)]/70">
          {loadError}
        </p>
        <Button
          type="button"
          onClick={() => setReloadKey((current) => current + 1)}
          className="mt-5 h-10 rounded-lg bg-[var(--brand-pine)] px-4 text-sm font-semibold text-[var(--brand-ivory)] hover:bg-[var(--brand-pine)]/90"
        >
          <RotateCcwIcon className="h-4 w-4" aria-hidden="true" />
          Try Again
        </Button>
      </div>
    );
  }

  if (mode === "edit" && (notFound || !listing)) {
    return (
      <div className="rounded-xl border border-[var(--brand-sage)] bg-white px-6 py-12 text-center sm:py-14">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--brand-sage)]/60">
          <PackageOpenIcon
            className="h-6 w-6 text-[var(--brand-pine)]"
            aria-hidden="true"
          />
        </div>
        <h2
          className="text-lg font-semibold text-[var(--brand-charcoal)]"
          style={{ fontFamily: "var(--font-heading)" }}
        >
          Listing not found
        </h2>
        <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-[var(--brand-charcoal)]/70">
          This listing does not exist, has been removed, or you do not have
          permission to edit it.
        </p>
        <Link
          href="/dashboard/seller/listings"
          className="mt-5 inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[var(--brand-pine)] px-4 text-sm font-semibold text-[var(--brand-ivory)] transition-colors hover:bg-[var(--brand-pine)]/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)] focus-visible:ring-offset-2"
        >
          <ArrowLeftIcon className="h-4 w-4" aria-hidden="true" />
          Back to My Listings
        </Link>
      </div>
    );
  }

  return (
    <ListingFormFields
      key={listing?._id ?? "create-listing"}
      mode={mode}
      categories={categories}
      listing={listing}
    />
  );
}

interface ListingFormFieldsProps {
  mode: ListingFormMode;
  categories: PublicCategory[];
  listing: PublicListing | null;
}

function ListingFormFields({
  mode,
  categories,
  listing,
}: ListingFormFieldsProps): React.JSX.Element {
  const router = useRouter();
  const isEdit = mode === "edit" && listing !== null;
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<ListingFormValues>({
    resolver: zodResolver(listingFormSchema),
    defaultValues: {
      title: listing?.title ?? "",
      description: listing?.description ?? "",
      categoryId: listing?.category?._id ?? "",
      condition: listing?.condition ?? ("" as ListingCondition),
      price: listing ? String(listing.price) : "",
      location: listing?.location ?? "",
      images:
        listing && listing.images.length > 0
          ? listing.images.map((url) => ({ url }))
          : [{ url: "" }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "images",
  });

  const categoryOptions: Array<{
    _id: string;
    name: string;
    isActive: boolean;
  }> = categories.map((category) => ({
    _id: category._id,
    name: category.name,
    isActive: true,
  }));

  const listingCategory = listing?.category ?? null;
  if (
    listingCategory &&
    !categoryOptions.some((category) => category._id === listingCategory._id)
  ) {
    categoryOptions.unshift({
      _id: listingCategory._id,
      name: listingCategory.name,
      isActive: false,
    });
  }

  const imagesRootError =
    errors.images && !Array.isArray(errors.images)
      ? (errors.images as { message?: string; root?: { message?: string } })
          .message ??
        (errors.images as { root?: { message?: string } }).root?.message
      : undefined;

  const onSubmit = async (data: ListingFormValues): Promise<void> => {
    setSubmitError(null);

    try {
      const token = await getAuthToken();
      const images = data.images.map((image) => image.url);
      const price = Number(data.price);

      if (isEdit && listing) {
        const payload: UpdateListingPayload = {};

        if (data.title !== listing.title) {
          payload.title = data.title;
        }
        if (data.description !== listing.description) {
          payload.description = data.description;
        }
        if (data.categoryId !== (listing.category?._id ?? "")) {
          payload.categoryId = data.categoryId;
        }
        if (data.condition !== listing.condition) {
          payload.condition = data.condition;
        }
        if (price !== listing.price) {
          payload.price = price;
        }
        if (data.location !== listing.location) {
          payload.location = data.location;
        }
        if (!arraysEqual(images, listing.images)) {
          payload.images = images;
        }

        if (Object.keys(payload).length === 0) {
          toast.info("No changes to save.");
          return;
        }

        await updateListing(listing._id, payload, token);
        toast.success("Listing updated successfully.");
        router.push("/dashboard/seller/listings");
        return;
      }

      await createListing(
        {
          title: data.title,
          description: data.description,
          images,
          price,
          categoryId: data.categoryId,
          condition: data.condition,
          location: data.location,
        },
        token,
      );
      toast.success("Listing submitted for approval.");
      router.push("/dashboard/seller/listings");
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to save the listing. Please try again.";
      setSubmitError(message);
      toast.error(message);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
      <div className="rounded-xl border border-[var(--brand-sage)] bg-white p-6 shadow-sm sm:p-8">
        <div className="space-y-6">
          {isEdit && listing ? (
            <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm leading-relaxed text-amber-800">
              <AlertTriangleIcon
                className="mt-0.5 h-4 w-4 shrink-0"
                aria-hidden="true"
              />
              <p>
                {listing.status === "sold"
                  ? "This listing is marked as sold. "
                  : ""}
                If this listing has existing confirmed orders, some changes may
                be restricted to keep order records consistent.
              </p>
            </div>
          ) : (
            <div className="flex items-start gap-3 rounded-lg border border-[var(--brand-sage)] bg-[var(--brand-sage)]/20 p-4 text-sm leading-relaxed text-[var(--brand-charcoal)]/75">
              <InfoIcon
                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-pine)]"
                aria-hidden="true"
              />
              <p>
                New listings are saved as{" "}
                <strong className="font-semibold text-[var(--brand-charcoal)]">
                  Pending
                </strong>{" "}
                and must be approved by an admin before they appear publicly.
              </p>
            </div>
          )}

          {submitError && (
            <Alert variant="destructive">
              <AlertTriangleIcon className="h-4 w-4" aria-hidden="true" />
              <AlertDescription>{submitError}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-2">
            <Label htmlFor="listing-title">
              Title <span className="text-red-500">*</span>
            </Label>
            <Input
              id="listing-title"
              placeholder="e.g., Samsung Galaxy S21 - 128GB"
              disabled={isSubmitting}
              {...register("title")}
              aria-invalid={!!errors.title}
              className="h-10"
            />
            {errors.title && (
              <p className="text-sm text-red-600">{errors.title.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="listing-description">
              Description <span className="text-red-500">*</span>
            </Label>
            <Textarea
              id="listing-description"
              placeholder="Describe the item's details, condition, and anything a buyer should know..."
              rows={5}
              disabled={isSubmitting}
              {...register("description")}
              aria-invalid={!!errors.description}
              className="min-h-28 resize-y"
            />
            {errors.description && (
              <p className="text-sm text-red-600">
                {errors.description.message}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="listing-category">
                Category <span className="text-red-500">*</span>
              </Label>
              <Controller
                name="categoryId"
                control={control}
                render={({ field }) => (
                  <Select
                    value={field.value || null}
                    onValueChange={(value) =>
                      field.onChange(typeof value === "string" ? value : "")
                    }
                    disabled={isSubmitting}
                  >
                    <SelectTrigger
                      id="listing-category"
                      onBlur={field.onBlur}
                      aria-invalid={!!errors.categoryId}
                      className="h-10 w-full border-[var(--brand-sage)] bg-white"
                    >
                      <SelectValue placeholder="Select a category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categoryOptions.map((category) => (
                        <SelectItem key={category._id} value={category._id}>
                          {category.isActive
                            ? category.name
                            : `${category.name} (inactive)`}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.categoryId && (
                <p className="text-sm text-red-600">
                  {errors.categoryId.message}
                </p>
              )}
              {categoryOptions.length === 0 && (
                <p className="text-xs leading-relaxed text-amber-700">
                  No active categories are available. Please contact an admin
                  before creating a listing.
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="listing-condition">
                Condition <span className="text-red-500">*</span>
              </Label>
              <Controller
                name="condition"
                control={control}
                render={({ field }) => (
                  <Select
                    value={field.value || null}
                    onValueChange={(value) =>
                      field.onChange(typeof value === "string" ? value : "")
                    }
                    disabled={isSubmitting}
                  >
                    <SelectTrigger
                      id="listing-condition"
                      onBlur={field.onBlur}
                      aria-invalid={!!errors.condition}
                      className="h-10 w-full border-[var(--brand-sage)] bg-white"
                    >
                      <SelectValue placeholder="Select condition" />
                    </SelectTrigger>
                    <SelectContent>
                      {CONDITION_OPTIONS.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.condition && (
                <p className="text-sm text-red-600">
                  {errors.condition.message}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="listing-price">
                Price (৳) <span className="text-red-500">*</span>
              </Label>
              <Input
                id="listing-price"
                type="number"
                inputMode="decimal"
                min="0.01"
                step="0.01"
                placeholder="0.00"
                disabled={isSubmitting}
                {...register("price")}
                aria-invalid={!!errors.price}
                className="h-10"
              />
              {errors.price && (
                <p className="text-sm text-red-600">{errors.price.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="listing-location">
                Location <span className="text-red-500">*</span>
              </Label>
              <Input
                id="listing-location"
                placeholder="e.g., Dhanmondi, Dhaka"
                disabled={isSubmitting}
                {...register("location")}
                aria-invalid={!!errors.location}
                className="h-10"
              />
              {errors.location && (
                <p className="text-sm text-red-600">
                  {errors.location.message}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-4 border-t border-[var(--brand-sage)] pt-5">
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--brand-sage)]/50 text-[var(--brand-pine)]">
                <ImageIcon className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-medium text-[var(--brand-charcoal)]">
                  Images <span className="text-red-500">*</span>
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-[var(--brand-charcoal)]/55">
                  Provide direct URLs to the item photos. At least one image is
                  required.
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {fields.map((field, index) => {
                const imageError = errors.images?.[index]?.url;
                const inputId = `listing-image-${index}`;

                return (
                  <div key={field.id} className="flex items-start gap-2">
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <Label htmlFor={inputId}>
                        Image {index + 1} URL{" "}
                        <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id={inputId}
                        type="url"
                        placeholder="https://example.com/image.jpg"
                        disabled={isSubmitting}
                        {...register(`images.${index}.url`)}
                        aria-invalid={!!imageError}
                        className="h-10"
                      />
                      {imageError && (
                        <p className="text-sm text-red-600">
                          {imageError.message}
                        </p>
                      )}
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={() => remove(index)}
                      disabled={isSubmitting || fields.length <= 1}
                      aria-label={`Remove image ${index + 1}`}
                      className="mt-6 h-10 w-10 shrink-0 border-[var(--brand-sage)] bg-white text-[var(--brand-charcoal)] hover:bg-[var(--brand-sage)]/30"
                    >
                      <Trash2Icon className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </div>
                );
              })}
            </div>

            {imagesRootError && (
              <p className="text-sm text-red-600">{imagesRootError}</p>
            )}

            <Button
              type="button"
              variant="outline"
              onClick={() => append({ url: "" })}
              disabled={isSubmitting}
              className="h-10 border-[var(--brand-sage)] bg-white text-[var(--brand-charcoal)] hover:bg-[var(--brand-sage)]/30"
            >
              <PlusIcon className="h-4 w-4" aria-hidden="true" />
              Add Another Image
            </Button>
          </div>
        </div>
      </div>

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Link
          href="/dashboard/seller/listings"
          className="inline-flex h-10 items-center justify-center rounded-lg border border-[var(--brand-sage)] bg-white px-4 text-sm font-medium text-[var(--brand-charcoal)] transition-colors duration-150 hover:bg-[var(--brand-sage)]/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)] focus-visible:ring-offset-2"
        >
          Cancel
        </Link>
        <Button
          type="submit"
          disabled={isSubmitting}
          className="h-10 bg-[var(--brand-pine)] px-4 text-sm font-semibold text-[var(--brand-ivory)] hover:bg-[var(--brand-pine)]/90"
        >
          {isSubmitting ? (
            <>
              <Loader2Icon className="h-4 w-4 animate-spin" aria-hidden="true" />
              {isEdit ? "Saving Changes..." : "Submitting Listing..."}
            </>
          ) : isEdit ? (
            "Save Changes"
          ) : (
            "Submit Listing"
          )}
        </Button>
      </div>
    </form>
  );
}

function SellerListingFormSkeleton(): React.JSX.Element {
  return (
    <div
      className="rounded-xl border border-[var(--brand-sage)] bg-white p-6 shadow-sm sm:p-8"
      aria-busy="true"
      aria-label="Loading listing form"
    >
      <div className="space-y-6">
        <Skeleton className="h-16 w-full rounded-lg bg-[var(--brand-sage)]/60" />
        <div className="space-y-2">
          <Skeleton className="h-4 w-16 bg-[var(--brand-sage)]" />
          <Skeleton className="h-10 w-full bg-[var(--brand-sage)]" />
        </div>
        <div className="space-y-2">
          <Skeleton className="h-4 w-24 bg-[var(--brand-sage)]" />
          <Skeleton className="h-28 w-full bg-[var(--brand-sage)]" />
        </div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <Skeleton className="h-4 w-20 bg-[var(--brand-sage)]" />
            <Skeleton className="h-10 w-full bg-[var(--brand-sage)]" />
          </div>
          <div className="space-y-2">
            <Skeleton className="h-4 w-24 bg-[var(--brand-sage)]" />
            <Skeleton className="h-10 w-full bg-[var(--brand-sage)]" />
          </div>
        </div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <Skeleton className="h-4 w-20 bg-[var(--brand-sage)]" />
            <Skeleton className="h-10 w-full bg-[var(--brand-sage)]" />
          </div>
          <div className="space-y-2">
            <Skeleton className="h-4 w-20 bg-[var(--brand-sage)]" />
            <Skeleton className="h-10 w-full bg-[var(--brand-sage)]" />
          </div>
        </div>
        <div className="space-y-3 border-t border-[var(--brand-sage)] pt-5">
          <Skeleton className="h-5 w-24 bg-[var(--brand-sage)]" />
          <Skeleton className="h-10 w-full bg-[var(--brand-sage)]" />
          <Skeleton className="h-10 w-40 bg-[var(--brand-sage)]" />
        </div>
      </div>
    </div>
  );
}
