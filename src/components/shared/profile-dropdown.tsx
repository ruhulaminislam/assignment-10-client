"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronDownIcon,
  LayoutDashboardIcon,
  LogOutIcon,
  PackageIcon,
  SettingsIcon,
  StoreIcon,
  type LucideIcon,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { getDashboardPath } from "@/lib/auth-routes";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Image from "next/image";
import { toast } from "sonner";

interface ProfileDropdownProps {
  variant?: "dropdown" | "mobile";
  onNavigate?: () => void;
}

interface ProfileSessionUser {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  profileImage?: string | null;
  role?: string | null;
}

interface ProfileMenuLink {
  label: string;
  href: string;
  icon: LucideIcon;
}

function getRoleLabel(role?: string | null): string {
  if (role === "admin") return "Admin";
  if (role === "seller") return "Seller";
  return "Buyer";
}

function getProfileHref(role?: string | null): string {
  if (role === "seller") return "/dashboard/seller/profile";
  if (role === "admin") return "/dashboard/admin/profile";
  return "/dashboard/user/profile";
}

function UserAvatar({
  image,
  name,
  size,
}: {
  image?: string | null;
  name: string;
  size: "sm" | "md";
}): React.JSX.Element {
  const sizeClasses = size === "sm" ? "h-9 w-9" : "h-10 w-10";

  if (image) {
    return (
      <Image
        src={image}
        alt={name}
        referrerPolicy="no-referrer"
        className={cn(sizeClasses, "shrink-0 rounded-full object-cover")}
        width={36}
        height={36}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={cn(
        sizeClasses,
        "flex shrink-0 items-center justify-center rounded-full bg-[var(--brand-pine)] text-sm font-semibold text-[var(--brand-ivory)]",
      )}
    >
      {name.charAt(0).toUpperCase()}
    </span>
  );
}

const MENU_ITEM_CLASSES =
  "flex min-h-11 cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium text-[var(--brand-charcoal)] outline-hidden transition-colors duration-150 focus:bg-[var(--brand-sage)] focus:text-[var(--brand-pine)] data-highlighted:bg-[var(--brand-sage)] data-highlighted:text-[var(--brand-pine)] [&_svg]:h-4 [&_svg]:w-4 [&_svg]:shrink-0 [&_svg]:text-[var(--brand-pine)]";

const LOGOUT_ITEM_CLASSES =
  "flex min-h-11 cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium text-red-600 outline-hidden transition-colors duration-150 focus:bg-red-50 focus:text-red-700 data-highlighted:bg-red-50 data-highlighted:text-red-700 [&_svg]:h-4 [&_svg]:w-4 [&_svg]:shrink-0 [&_svg]:text-red-600";

export function ProfileDropdown({
  variant = "dropdown",
  onNavigate,
}: ProfileDropdownProps): React.JSX.Element | null {
  const router = useRouter();
  // Better Auth's hook inference resolves to never with the current plugin tuple.
  const { data: session } = authClient.useSession() as unknown as {
    data: { user: ProfileSessionUser } | null;
    isPending: boolean;
  };
  const user = session?.user;

  if (!user) {
    return null;
  }

  const role = user.role;
  const roleLabel = getRoleLabel(role);
  const profileImage = user.image || user.profileImage;

  const menuLinks: ProfileMenuLink[] = [
    {
      label: "Dashboard",
      href: getDashboardPath(role),
      icon: LayoutDashboardIcon,
    },
    ...(role === "admin"
      ? []
      : [
          {
            label: "My Orders",
            href:
              role === "seller"
                ? "/dashboard/seller/purchases"
                : "/dashboard/user/orders",
            icon: PackageIcon,
          },
        ]),
    ...(role === "seller"
      ? [
          {
            label: "My Listings",
            href: "/dashboard/seller/listings",
            icon: StoreIcon,
          },
        ]
      : []),
    {
      label: "Profile Settings",
      href: getProfileHref(role),
      icon: SettingsIcon,
    },
  ];

  async function handleLogout(): Promise<void> {
    try {
      const result = await authClient.signOut({});
      if (result?.error) {
        toast.error(
          "Failed to sign out. Please try again.",
        );
       
        return;
      }
     toast.success(
          "Successfully signed out",
        );
      onNavigate?.();
      router.push("/");
      router.refresh();
    } catch (error) {
      console.error("Failed to sign out", error);
    }
  }

  if (variant === "mobile") {
    return (
      <div className="rounded-xl border border-[var(--brand-sage)] bg-white p-3">
        <div className="flex items-center gap-3 px-1 py-1">
          <UserAvatar image={profileImage} name={user.name} size="md" />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-[var(--brand-charcoal)]">
              {user.name}
            </p>
            <p className="mt-0.5 text-xs font-medium text-[var(--brand-charcoal)]/70">
              {roleLabel}
            </p>
          </div>
        </div>

        <div
          className="my-2 h-px bg-[var(--brand-sage)]"
          aria-hidden="true"
        />

        <nav aria-label="Account navigation" className="flex flex-col gap-0.5">
          {menuLinks.map(({ label, href, icon: Icon }) => (
            <Link
              key={label}
              href={href}
              onClick={onNavigate}
              className={cn(MENU_ITEM_CLASSES, "hover:bg-[var(--brand-sage)]")}
            >
              <Icon aria-hidden="true" />
              {label}
            </Link>
          ))}
          <button
            type="button"
            onClick={() => void handleLogout()}
            className={cn(LOGOUT_ITEM_CLASSES, "w-full text-left hover:bg-red-50")}
          >
            <LogOutIcon aria-hidden="true" />
            Logout
          </button>
        </nav>
      </div>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Open profile menu for ${user.name}`}
        className="flex h-11 items-center gap-0.5 rounded-full border border-transparent pl-1 pr-2 text-[var(--brand-charcoal)] transition-all duration-150 hover:bg-[var(--brand-sage)]/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)] focus-visible:ring-offset-2 active:scale-95 data-popup-open:bg-[var(--brand-sage)]"
      >
        <UserAvatar image={profileImage} name={user.name} size="sm" />
        <ChevronDownIcon
          className="h-4 w-4 text-[var(--brand-charcoal)]/70"
          aria-hidden="true"
        />
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        sideOffset={8}
        className="w-64 max-w-[calc(100vw-2rem)] rounded-xl border border-[var(--brand-sage)] bg-white p-2 text-[var(--brand-charcoal)] shadow-xl shadow-[var(--brand-charcoal)]/10"
      >
        <div className="flex items-center gap-3 px-2 py-2">
          <UserAvatar image={profileImage} name={user.name} size="md" />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-[var(--brand-charcoal)]">
              {user.name}
            </p>
            <p className="mt-0.5 text-xs font-medium text-[var(--brand-charcoal)]/70">
              {roleLabel}
            </p>
          </div>
        </div>

        <DropdownMenuSeparator className="my-1.5 bg-[var(--brand-sage)]" />

        <DropdownMenuGroup>
          {menuLinks.map(({ label, href, icon: Icon }) => (
            <DropdownMenuItem
              key={label}
              render={<Link href={href} onClick={onNavigate} />}
              className={MENU_ITEM_CLASSES}
            >
              <Icon aria-hidden="true" />
              {label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>

        <DropdownMenuSeparator className="my-1.5 bg-[var(--brand-sage)]" />

        <DropdownMenuItem
          variant="destructive"
          onClick={() => void handleLogout()}
          className={LOGOUT_ITEM_CLASSES}
        >
          <LogOutIcon aria-hidden="true" />
          Logout
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
