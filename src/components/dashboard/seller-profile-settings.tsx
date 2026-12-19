"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { toast } from "sonner";
import {
  BriefcaseIcon,
  CameraIcon,
  CheckIcon,
  CircleAlertIcon,
  FileTextIcon,
  ImageIcon,
  LockIcon,
  Loader2,
  MailIcon,
  MapPinIcon,
  PencilIcon,
  PhoneIcon,
  ShieldCheckIcon,
  UserRoundIcon,
  XIcon,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { authClient } from "@/lib/auth-client";
import {
  updateSellerProfile,
  ProfileApiError,
  type SellerProfileUpdateField,
} from "@/lib/api";

export interface SellerProfileSettingsUser {
  id?: string;
  name: string;
  email: string;
  role?: string | null;
  image?: string | null;
  profileImage?: string | null;
  phone?: string | null;
  address?: string | null;
  businessName?: string | null;
  businessDescription?: string | null;
  sellerStatus?: string | null;
  isBanned?: boolean | null;
  isSuspended?: boolean | null;
}

interface SellerProfileSettingsProps {
  user: SellerProfileSettingsUser;
}

type EditableField = "phone" | "address" | "profileImage" | "businessName" | "businessDescription";

interface ProfileValues {
  phone: string;
  address: string;
  profileImage: string;
  businessName: string;
  businessDescription: string;
}

const EMPTY_VALUE_TEXT = "Not provided";

function getRoleLabel(role?: string | null): string {
  if (role === "admin") return "Admin";
  if (role === "seller") return "Seller";
  return "Buyer";
}

function getSellerStatusLabel(sellerStatus?: string | null): {
  label: string;
  className: string;
  dotClassName: string;
} | null {
  if (!sellerStatus) return null;

  if (sellerStatus === "approved") {
    return {
      label: "Approved Seller",
      className: "border-emerald-200 bg-emerald-50 text-emerald-700",
      dotClassName: "bg-emerald-500",
    };
  }

  if (sellerStatus === "pending") {
    return {
      label: "Pending Approval",
      className: "border-amber-200 bg-amber-50 text-amber-800",
      dotClassName: "bg-amber-500",
    };
  }

  if (sellerStatus === "rejected") {
    return {
      label: "Rejected",
      className: "border-red-200 bg-red-50 text-red-700",
      dotClassName: "bg-red-500",
    };
  }

  return null;
}

function getAccountStatus(
  user: SellerProfileSettingsUser,
): { label: string; className: string; dotClassName: string } | null {
  const hasStatusFields =
    typeof user.isBanned === "boolean" ||
    typeof user.isSuspended === "boolean";

  if (!hasStatusFields) {
    return null;
  }

  if (user.isBanned) {
    return {
      label: "Banned",
      className: "border-red-200 bg-red-50 text-red-700",
      dotClassName: "bg-red-500",
    };
  }

  if (user.isSuspended) {
    return {
      label: "Suspended",
      className: "border-amber-200 bg-amber-50 text-amber-800",
      dotClassName: "bg-amber-500",
    };
  }

  return {
    label: "Active",
    className: "border-emerald-200 bg-emerald-50 text-emerald-700",
    dotClassName: "bg-emerald-500",
  };
}

function isValidImageUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function getInitial(name: string): string {
  return name.trim().charAt(0).toUpperCase() || "S";
}

const inputClassName = (hasError: boolean): string =>
  cn(
    "mt-2 w-full rounded-lg border bg-white px-3.5 py-2.5 text-base text-[var(--brand-charcoal)] placeholder:text-[var(--brand-charcoal)]/35 transition-all duration-150 focus:outline-none focus:ring-2 sm:text-sm",
    hasError
      ? "border-red-400 focus:border-red-500 focus:ring-red-500/20"
      : "border-[var(--brand-sage)] focus:border-[var(--brand-pine)] focus:ring-[var(--brand-pine)]/20",
  );

const primaryButtonClassName =
  "h-11 rounded-lg bg-[var(--brand-pine)] px-4 text-sm font-semibold text-[var(--brand-ivory)] shadow-sm transition-all duration-150 hover:bg-[var(--brand-pine)]/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)] focus-visible:ring-offset-2 active:scale-[0.99]";

const outlineButtonClassName =
  "h-11 rounded-lg border border-[var(--brand-pine)] bg-transparent px-4 text-sm font-semibold text-[var(--brand-pine)] transition-all duration-150 hover:bg-[var(--brand-pine)]/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)] focus-visible:ring-offset-2 active:scale-[0.99]";

const rowClassName =
  "rounded-xl border border-[var(--brand-sage)] bg-white px-4 py-4 shadow-sm transition-colors duration-150 sm:px-6 sm:py-5";

const editingRowClassName =
  "border-[var(--brand-pine)]/40 ring-2 ring-[var(--brand-pine)]/10";

const iconBoxClassName =
  "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--brand-sage)]/60 text-[var(--brand-pine)] sm:h-11 sm:w-11";

const labelClassName =
  "block text-xs font-semibold uppercase tracking-wider text-[var(--brand-charcoal)]/55";

const valueClassName =
  "mt-1.5 break-words text-base font-medium leading-relaxed text-[var(--brand-charcoal)]";

function FieldError({ id, message }: { id: string; message: string }) {
  return (
    <p
      id={id}
      role="alert"
      className="mt-1.5 flex items-center gap-1 text-xs font-medium text-red-600"
    >
      <CircleAlertIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      {message}
    </p>
  );
}

interface ProfileFieldRowProps {
  id: string;
  label: string;
  icon: LucideIcon;
  value: string;
  emptyText?: string;
  canEdit?: boolean;
  isEditing?: boolean;
  draft?: string;
  error?: string | null;
  inputType?: "text" | "tel" | "textarea";
  placeholder?: string;
  autoComplete?: string;
  maxLength?: number;
  isSaving?: boolean;
  onEdit?: () => void;
  onCancel?: () => void;
  onSave?: () => void;
  onDraftChange?: (value: string) => void;
}

function ProfileFieldRow({
  id,
  label,
  icon: Icon,
  value,
  emptyText = EMPTY_VALUE_TEXT,
  canEdit = false,
  isEditing = false,
  draft = "",
  error = null,
  inputType = "text",
  placeholder,
  autoComplete,
  maxLength,
  isSaving = false,
  onEdit,
  onCancel,
  onSave,
  onDraftChange,
}: ProfileFieldRowProps): React.JSX.Element {
  const inputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!isEditing) {
      return;
    }

    const timeout = window.setTimeout(() => {
      if (inputType === "textarea") {
        textareaRef.current?.focus();
        textareaRef.current?.select();
      } else {
        inputRef.current?.focus();
        inputRef.current?.select();
      }
    }, 0);

    return () => window.clearTimeout(timeout);
  }, [isEditing, inputType]);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    onSave?.();
  }

  function handleKeyDown(event: React.KeyboardEvent): void {
    if (event.key === "Escape") {
      event.preventDefault();
      onCancel?.();
    }
  }

  if (isEditing) {
    const describedBy = error ? `${id}-error` : undefined;

    return (
      <form
        onSubmit={handleSubmit}
        noValidate
        className={cn(rowClassName, editingRowClassName)}
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex min-w-0 flex-1 items-start gap-4">
            <span className={iconBoxClassName}>
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <label htmlFor={id} className={labelClassName}>
                {label}
              </label>

              {inputType === "textarea" ? (
                <textarea
                  ref={textareaRef}
                  id={id}
                  value={draft}
                  onChange={(event) => onDraftChange?.(event.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={placeholder}
                  autoComplete={autoComplete}
                  maxLength={maxLength}
                  rows={3}
                  aria-invalid={Boolean(error)}
                  aria-describedby={describedBy}
                  className={cn(
                    inputClassName(Boolean(error)),
                    "min-h-24 resize-y",
                  )}
                />
              ) : (
                <input
                  ref={inputRef}
                  id={id}
                  type={inputType}
                  value={draft}
                  onChange={(event) => onDraftChange?.(event.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={placeholder}
                  autoComplete={autoComplete}
                  maxLength={maxLength}
                  aria-invalid={Boolean(error)}
                  aria-describedby={describedBy}
                  className={inputClassName(Boolean(error))}
                />
              )}

              {error ? <FieldError id={`${id}-error`} message={error} /> : null}
            </div>
          </div>

          <div className="flex w-full items-center gap-2 sm:pl-14 lg:w-auto lg:shrink-0 lg:pt-6 lg:pl-0">
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={isSaving}
              className={cn(outlineButtonClassName, "flex-1 lg:flex-none")}
            >
              <XIcon className="h-4 w-4" aria-hidden="true" />
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSaving}
              className={cn(primaryButtonClassName, "flex-1 lg:flex-none")}
            >
              {isSaving ? (
                <>
                  <Loader2
                    className="h-4 w-4 animate-spin"
                    aria-hidden="true"
                  />
                  Saving...
                </>
              ) : (
                <>
                  <CheckIcon className="h-4 w-4" aria-hidden="true" />
                  Save
                </>
              )}
            </Button>
          </div>
        </div>
      </form>
    );
  }

  return (
    <div className={rowClassName}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 flex-1 items-start gap-4 sm:items-center">
          <span className={iconBoxClassName}>
            <Icon className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <p className={labelClassName}>{label}</p>
            <p className={valueClassName}>
              {value ? (
                value
              ) : (
                <span className="font-normal italic text-[var(--brand-charcoal)]/45">
                  {emptyText}
                </span>
              )}
            </p>
          </div>
        </div>

        {canEdit ? (
          <Button
            type="button"
            variant="outline"
            onClick={onEdit}
            disabled={isSaving}
            className={cn(outlineButtonClassName, "w-full shrink-0 sm:w-auto")}
          >
            <PencilIcon className="h-4 w-4" aria-hidden="true" />
            Edit
          </Button>
        ) : (
          <span className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border border-[var(--brand-sage)] bg-[var(--brand-ivory)]/70 px-3 py-1 text-xs font-medium text-[var(--brand-charcoal)]/55">
            <LockIcon className="h-3.5 w-3.5" aria-hidden="true" />
            Read-only
          </span>
        )}
      </div>
    </div>
  );
}

interface ProfileImageRowProps {
  name: string;
  value: string;
  isEditing: boolean;
  isSaving: boolean;
  draft: string;
  error: string | null;
  savedImageFailed: boolean;
  onSavedImageError: () => void;
  onEdit: () => void;
  onCancel: () => void;
  onSave: () => void;
  onDraftChange: (value: string) => void;
}

function ProfileImageRow({
  name,
  value,
  isEditing,
  isSaving,
  draft,
  error,
  savedImageFailed,
  onSavedImageError,
  onEdit,
  onCancel,
  onSave,
  onDraftChange,
}: ProfileImageRowProps): React.JSX.Element {
  const inputRef = useRef<HTMLInputElement>(null);
  const [failedPreviewUrl, setFailedPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!isEditing) {
      return;
    }

    const timeout = window.setTimeout(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    }, 0);

    return () => window.clearTimeout(timeout);
  }, [isEditing]);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    onSave();
  }

  function handleKeyDown(event: React.KeyboardEvent): void {
    if (event.key === "Escape") {
      event.preventDefault();
      onCancel();
    }
  }

  const initial = getInitial(name);

  if (isEditing) {
    const trimmedDraft = draft.trim();
    const draftIsValid = isValidImageUrl(trimmedDraft);
    const previewUrl = draftIsValid ? trimmedDraft : value;
    const canShowPreview = Boolean(previewUrl) && failedPreviewUrl !== previewUrl;

    return (
      <form
        onSubmit={handleSubmit}
        noValidate
        className={cn(rowClassName, editingRowClassName)}
      >
        <div className="space-y-5">
          <div className="flex items-start gap-4">
            <span className={iconBoxClassName}>
              <CameraIcon className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <p className={labelClassName}>Profile Image</p>

              <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-start">
                <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full border-2 border-white bg-[var(--brand-sage)] shadow-md ring-1 ring-[var(--brand-sage)]">
                  {canShowPreview && previewUrl ? (
                    <Image
                      key={previewUrl}
                      src={previewUrl}
                      alt="Profile image preview"
                      fill
                      sizes="80px"
                      referrerPolicy="no-referrer"
                      className="object-cover"
                      onError={() => setFailedPreviewUrl(previewUrl)}
                    />
                  ) : (
                    <span
                      aria-hidden="true"
                      className="flex h-full w-full items-center justify-center text-lg font-semibold text-[var(--brand-pine)]"
                    >
                      {value ? (
                        <ImageIcon className="h-7 w-7" aria-hidden="true" />
                      ) : (
                        initial
                      )}
                    </span>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <label
                    htmlFor="profile-image-url"
                    className="block text-sm font-medium text-[var(--brand-charcoal)]"
                  >
                    Image URL
                  </label>
                  <input
                    ref={inputRef}
                    id="profile-image-url"
                    type="url"
                    value={draft}
                    onChange={(event) => onDraftChange(event.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="https://example.com/photo.jpg"
                    autoComplete="url"
                    maxLength={2048}
                    aria-invalid={Boolean(error)}
                    aria-describedby={
                      error ? "profile-image-error" : "profile-image-hint"
                    }
                    className={inputClassName(Boolean(error))}
                  />

                  {error ? (
                    <FieldError
                      id="profile-image-error"
                      message={error}
                    />
                  ) : (
                    <p
                      id="profile-image-hint"
                      className="mt-1.5 text-xs leading-relaxed text-[var(--brand-charcoal)]/50"
                    >
                      Paste a direct image URL from an image hosting service.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="flex w-full flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={isSaving}
              className={cn(outlineButtonClassName, "w-full sm:w-auto")}
            >
              <XIcon className="h-4 w-4" aria-hidden="true" />
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSaving}
              className={cn(primaryButtonClassName, "w-full sm:w-auto")}
            >
              {isSaving ? (
                <>
                  <Loader2
                    className="h-4 w-4 animate-spin"
                    aria-hidden="true"
                  />
                  Saving...
                </>
              ) : (
                <>
                  <CheckIcon className="h-4 w-4" aria-hidden="true" />
                  Save
                </>
              )}
            </Button>
          </div>
        </div>
      </form>
    );
  }

  return (
    <div className={rowClassName}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 flex-1 items-start gap-4">
          <span className={iconBoxClassName}>
            <CameraIcon className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <p className={labelClassName}>Profile Image</p>
            <div className="mt-2 flex items-center gap-3">
              <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full border border-[var(--brand-sage)] bg-[var(--brand-sage)]/60">
                {value && !savedImageFailed ? (
                  <Image
                    src={value}
                    alt="Current profile image"
                    fill
                    sizes="48px"
                    referrerPolicy="no-referrer"
                    className="object-cover"
                    onError={onSavedImageError}
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    className="flex h-full w-full items-center justify-center text-sm font-semibold text-[var(--brand-pine)]"
                  >
                    {initial}
                  </span>
                )}
              </div>
              <p className="min-w-0 line-clamp-2 break-all text-sm leading-relaxed text-[var(--brand-charcoal)]/75">
                {value || (
                  <span className="italic text-[var(--brand-charcoal)]/45">
                    No profile image added
                  </span>
                )}
              </p>
            </div>
          </div>
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={onEdit}
          disabled={isSaving}
          className={cn(outlineButtonClassName, "w-full shrink-0 sm:w-auto")}
        >
          <CameraIcon className="h-4 w-4" aria-hidden="true" />
          Change Photo
        </Button>
      </div>
    </div>
  );
}

export function SellerProfileSettings({
  user,
}: SellerProfileSettingsProps): React.JSX.Element {
  const [values, setValues] = useState<ProfileValues>(() => ({
    phone: user.phone ?? "",
    address: user.address ?? "",
    profileImage: user.profileImage || user.image || "",
    businessName: user.businessName ?? "",
    businessDescription: user.businessDescription ?? "",
  }));
  const [editingField, setEditingField] = useState<EditableField | null>(null);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [failedImageUrl, setFailedImageUrl] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const savingRef = useRef(false);

  const displayName = user.name?.trim() || "Your Profile";
  const displayEmail = user.email?.trim() || "Email not available";
  const roleLabel = getRoleLabel(user.role);
  const sellerStatus = getSellerStatusLabel(user.sellerStatus);
  const accountStatus = getAccountStatus(user);
  const profileImage = values.profileImage;
  const showProfileImage =
    Boolean(profileImage) && failedImageUrl !== profileImage;
  const initial = getInitial(user.name || "");

  function beginEdit(field: EditableField): void {
    setEditingField(field);
    setDraft(values[field]);
    setError(null);
  }

  function cancelEdit(): void {
    setEditingField(null);
    setDraft("");
    setError(null);
  }

  function handleSave(field: EditableField): void {
    const nextValue = draft.trim();

    // Basic client-side validation
    if (editingField === "profileImage") {
      if (!nextValue) {
        setError("Profile image URL is required.");
        return;
      }
      if (!isValidImageUrl(nextValue)) {
        setError("Please enter a valid image URL.");
        return;
      }
    }

    if (editingField === "businessName") {
      if (!nextValue) {
        setError("Business name is required.");
        return;
      }
      if (nextValue.length < 2) {
        setError("Business name must be at least 2 characters.");
        return;
      }
    }

    // Prevent duplicate saves
    if (savingRef.current) {
      return;
    }

    savingRef.current = true;
    setIsSaving(true);

    // Map field names for success messages
    const fieldLabels: Record<EditableField, string> = {
      phone: "Phone number",
      address: "Address",
      profileImage: "Profile image",
      businessName: "Business name",
      businessDescription: "Business description",
    };

    // Async API call
    (async () => {
      try {
        const tokenResponse = (await authClient.$fetch("/token", {
          method: "GET",
        })) as {
          data?: { token?: unknown } | null;
          error?: { status?: number; message?: string } | null;
        };

        const token = tokenResponse.data?.token;
        if (typeof token !== "string" || !token) {
          const status = tokenResponse.error?.status;
          throw new ProfileApiError(
            status === 401
              ? "Your session has expired. Please sign in again."
              : "Unable to verify your session. Please sign in again.",
            status ?? 401,
          );
        }

        // Call the API
        const payload: Partial<Record<SellerProfileUpdateField, string>> = {
          [field]: nextValue,
        };
        await updateSellerProfile(payload, token);

        // Update local state
        setValues((previous) => ({ ...previous, [field]: nextValue }));
        if (field === "profileImage") {
          setFailedImageUrl(null);
        }
        setEditingField(null);
        setDraft("");
        setError(null);
        toast.success(`${fieldLabels[field]} updated successfully.`);

        // Wait briefly for toast to show, then reload page to sync session
        await new Promise((resolve) => window.setTimeout(resolve, 900));
        window.location.reload();
      } catch (updateError) {
        savingRef.current = false;
        setIsSaving(false);
        const message =
          updateError instanceof ProfileApiError
            ? updateError.message
            : "Something went wrong while updating your profile. Please try again.";
        setError(message);
        toast.error(message);
      }
    })();
  }

  return (
    <div className="mx-auto w-full max-w-4xl space-y-8 pb-8">
      {/* Page heading */}
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--brand-copper)]">
          Seller Account Settings
        </p>
        <h1
          className="mt-2 text-3xl font-bold tracking-tight text-[var(--brand-charcoal)] sm:text-4xl"
          style={{ fontFamily: "var(--font-heading)" }}
        >
          Profile Settings
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[var(--brand-charcoal)]/65 sm:text-base">
          Manage your seller profile, business information, and personal details.
        </p>
      </div>

      {/* Profile header */}
      <section
        aria-labelledby="profile-display-name"
        className="overflow-hidden rounded-2xl border border-[var(--brand-sage)] bg-white shadow-sm"
      >
        <div className="relative h-24 overflow-hidden bg-[var(--brand-pine)] sm:h-28">
          <div
            className="absolute -left-10 -top-16 h-44 w-44 rounded-full bg-[var(--brand-champagne)]/10"
            aria-hidden="true"
          />
          <div
            className="absolute right-10 top-5 h-24 w-24 rounded-full bg-[var(--brand-sage)]/10"
            aria-hidden="true"
          />
          <div
            className="absolute -bottom-20 right-1/4 h-40 w-40 rounded-full bg-[var(--brand-copper)]/15"
            aria-hidden="true"
          />
        </div>

        <div className="flex flex-col items-center px-6 pb-8 text-center sm:px-10">
          <div className="relative -mt-14 h-28 w-28 overflow-hidden rounded-full border-4 border-white bg-[var(--brand-sage)] shadow-lg ring-1 ring-[var(--brand-sage)] sm:-mt-16 sm:h-32 sm:w-32">
            {showProfileImage ? (
              <Image
                src={profileImage}
                alt={`${displayName} profile photo`}
                fill
                sizes="128px"
                referrerPolicy="no-referrer"
                className="object-cover"
                onError={() => setFailedImageUrl(profileImage)}
              />
            ) : (
              <span
                aria-hidden="true"
                className="flex h-full w-full items-center justify-center text-3xl font-bold text-[var(--brand-pine)] sm:text-4xl"
              >
                {initial}
              </span>
            )}
          </div>

          <h2
            id="profile-display-name"
            className="mt-5 max-w-full break-words text-xl font-semibold tracking-tight text-[var(--brand-charcoal)] sm:text-2xl"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            {displayName}
          </h2>
          <p className="mt-1 max-w-full break-all text-sm text-[var(--brand-charcoal)]/65">
            {displayEmail}
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--brand-sage)] bg-[var(--brand-sage)]/50 px-3 py-1 text-xs font-semibold text-[var(--brand-pine)]">
              <UserRoundIcon className="h-3.5 w-3.5" aria-hidden="true" />
              {roleLabel}
            </span>

            {sellerStatus ? (
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold",
                  sellerStatus.className,
                )}
              >
                <span
                  className={cn(
                    "h-1.5 w-1.5 rounded-full",
                    sellerStatus.dotClassName,
                  )}
                  aria-hidden="true"
                />
                {sellerStatus.label}
              </span>
            ) : null}

            {accountStatus ? (
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold",
                  accountStatus.className,
                )}
              >
                <span
                  className={cn(
                    "h-1.5 w-1.5 rounded-full",
                    accountStatus.dotClassName,
                  )}
                  aria-hidden="true"
                />
                {accountStatus.label}
              </span>
            ) : null}
          </div>
        </div>
      </section>

      {/* Personal information */}
      <section
        aria-labelledby="personal-information-heading"
        className="space-y-4"
      >
        <div className="px-1 sm:px-2">
          <h2
            id="personal-information-heading"
            className="text-xl font-semibold tracking-tight text-[var(--brand-charcoal)] sm:text-2xl"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            Personal Information
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-[var(--brand-charcoal)]/60">
            Your personal contact details and account information.
          </p>
        </div>

        <div className="space-y-3 sm:space-y-4">
          <ProfileFieldRow
            id="profile-name"
            label="Full Name"
            icon={UserRoundIcon}
            value={user.name ?? ""}
            canEdit={false}
            isEditing={false}
          />

          <ProfileFieldRow
            id="profile-email"
            label="Email Address"
            icon={MailIcon}
            value={user.email ?? ""}
            emptyText="No email available"
            canEdit={false}
            isEditing={false}
          />

          <ProfileFieldRow
            id="profile-role"
            label="Role"
            icon={ShieldCheckIcon}
            value={roleLabel}
            canEdit={false}
            isEditing={false}
          />

          <ProfileFieldRow
            id="profile-phone"
            label="Phone Number"
            icon={PhoneIcon}
            value={values.phone}
            canEdit
            isEditing={editingField === "phone"}
            draft={draft}
            error={editingField === "phone" ? error : null}
            inputType="tel"
            placeholder="Enter your phone number"
            autoComplete="tel"
            maxLength={30}
            isSaving={isSaving}
            onEdit={() => beginEdit("phone")}
            onCancel={cancelEdit}
            onSave={() => handleSave("phone")}
            onDraftChange={setDraft}
          />

          <ProfileFieldRow
            id="profile-address"
            label="Address"
            icon={MapPinIcon}
            value={values.address}
            canEdit
            isEditing={editingField === "address"}
            draft={draft}
            error={editingField === "address" ? error : null}
            inputType="textarea"
            placeholder="Enter your address"
            autoComplete="street-address"
            maxLength={500}
            isSaving={isSaving}
            onEdit={() => beginEdit("address")}
            onCancel={cancelEdit}
            onSave={() => handleSave("address")}
            onDraftChange={setDraft}
          />

          <ProfileImageRow
            name={user.name || ""}
            value={values.profileImage}
            isEditing={editingField === "profileImage"}
            isSaving={isSaving}
            draft={draft}
            error={editingField === "profileImage" ? error : null}
            savedImageFailed={failedImageUrl === values.profileImage}
            onSavedImageError={() => setFailedImageUrl(values.profileImage)}
            onEdit={() => beginEdit("profileImage")}
            onCancel={cancelEdit}
            onSave={() => handleSave("profileImage")}
            onDraftChange={setDraft}
          />
        </div>
      </section>

      {/* Business information */}
      <section
        aria-labelledby="business-information-heading"
        className="space-y-4"
      >
        <div className="px-1 sm:px-2">
          <h2
            id="business-information-heading"
            className="text-xl font-semibold tracking-tight text-[var(--brand-charcoal)] sm:text-2xl"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            Business Information
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-[var(--brand-charcoal)]/60">
            Your business details displayed on your seller profile.
          </p>
        </div>

        <div className="space-y-3 sm:space-y-4">
          <ProfileFieldRow
            id="business-name"
            label="Business Name"
            icon={BriefcaseIcon}
            value={values.businessName}
            canEdit
            isEditing={editingField === "businessName"}
            draft={draft}
            error={editingField === "businessName" ? error : null}
            inputType="text"
            placeholder="Enter your business name"
            autoComplete="organization"
            maxLength={200}
            isSaving={isSaving}
            onEdit={() => beginEdit("businessName")}
            onCancel={cancelEdit}
            onSave={() => handleSave("businessName")}
            onDraftChange={setDraft}
          />

          <ProfileFieldRow
            id="business-description"
            label="Business Description"
            icon={FileTextIcon}
            value={values.businessDescription}
            canEdit
            isEditing={editingField === "businessDescription"}
            draft={draft}
            error={editingField === "businessDescription" ? error : null}
            inputType="textarea"
            placeholder="Describe your business"
            autoComplete="off"
            maxLength={1000}
            isSaving={isSaving}
            onEdit={() => beginEdit("businessDescription")}
            onCancel={cancelEdit}
            onSave={() => handleSave("businessDescription")}
            onDraftChange={setDraft}
          />
        </div>
      </section>
    </div>
  );
}

export function SellerProfileSettingsSkeleton(): React.JSX.Element {
  return (
    <div className="mx-auto w-full max-w-4xl space-y-8 pb-8">
      <div className="mx-auto max-w-2xl space-y-3 text-center">
        <Skeleton className="mx-auto h-4 w-32" />
        <Skeleton className="mx-auto h-10 w-64" />
        <Skeleton className="mx-auto h-5 w-96" />
      </div>

      <div className="overflow-hidden rounded-2xl border border-[var(--brand-sage)] bg-white shadow-sm">
        <Skeleton className="h-24 w-full sm:h-28" />
        <div className="flex flex-col items-center px-6 pb-8 text-center sm:px-10">
          <Skeleton className="relative -mt-14 h-28 w-28 rounded-full sm:-mt-16 sm:h-32 sm:w-32" />
          <Skeleton className="mt-5 h-7 w-48" />
          <Skeleton className="mt-2 h-5 w-64" />
          <div className="mt-4 flex gap-2">
            <Skeleton className="h-6 w-20 rounded-full" />
            <Skeleton className="h-6 w-28 rounded-full" />
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <div className="px-1 sm:px-2">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="mt-2 h-5 w-96" />
        </div>
        <div className="space-y-3 sm:space-y-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full rounded-xl" />
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <div className="px-1 sm:px-2">
          <Skeleton className="h-8 w-56" />
          <Skeleton className="mt-2 h-5 w-80" />
        </div>
        <div className="space-y-3 sm:space-y-4">
          {Array.from({ length: 2 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full rounded-xl" />
          ))}
        </div>
      </div>
    </div>
  );
}
