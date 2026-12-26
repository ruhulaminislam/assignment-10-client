"use client";

import * as React from "react";
import {
  BadgeCheckIcon,
  BellIcon,
  BellOffIcon,
  CheckCircleIcon,
  CreditCardIcon,
  Loader2Icon,
  RefreshCwIcon,
  ShoppingBagIcon,
  XCircleIcon,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import {
  getNotifications,
  markAllNotificationsAsRead,
  markNotificationAsRead,
  type NotificationRecord,
  type NotificationType,
} from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Skeleton } from "@/components/ui/skeleton";

interface NotificationVisual {
  icon: LucideIcon;
  className: string;
}

const NOTIFICATION_VISUALS: Record<NotificationType, NotificationVisual> = {
  listing_approved: {
    icon: CheckCircleIcon,
    className: "bg-emerald-50 text-emerald-700",
  },
  listing_rejected: {
    icon: XCircleIcon,
    className: "bg-red-50 text-red-600",
  },
  seller_application_approved: {
    icon: BadgeCheckIcon,
    className: "bg-emerald-50 text-emerald-700",
  },
  seller_application_rejected: {
    icon: XCircleIcon,
    className: "bg-red-50 text-red-600",
  },
  order_placed: {
    icon: ShoppingBagIcon,
    className: "bg-[var(--brand-sage)] text-[var(--brand-pine)]",
  },
  payment_success: {
    icon: CreditCardIcon,
    className: "bg-emerald-50 text-emerald-700",
  },
};

const FALLBACK_VISUAL: NotificationVisual = {
  icon: BellIcon,
  className: "bg-[var(--brand-sage)] text-[var(--brand-pine)]",
};

const notificationDateFormatter = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

function formatNotificationTimestamp(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return "—";
  }
  return notificationDateFormatter.format(date);
}

async function getAuthToken(): Promise<string> {
  const tokenResponse = (await authClient.$fetch("/token", {
    method: "GET",
  })) as {
    data?: { token?: unknown } | null;
    error?: { status?: number; message?: string } | null;
  };

  const tokenValue = tokenResponse.data?.token;
  if (typeof tokenValue !== "string" || !tokenValue) {
    throw new Error(
      tokenResponse.error?.message ||
        "Your session has expired. Please sign in again.",
    );
  }

  return tokenValue;
}

export function NotificationBell(): React.JSX.Element {
  const [open, setOpen] = React.useState(false);
  const [notifications, setNotifications] = React.useState<
    NotificationRecord[]
  >([]);
  const [unreadCount, setUnreadCount] = React.useState(0);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [refreshKey, setRefreshKey] = React.useState(0);
  const [markingId, setMarkingId] = React.useState<string | null>(null);
  const [isMarkingAll, setIsMarkingAll] = React.useState(false);

  React.useEffect(() => {
    let cancelled = false;

    async function loadNotifications(): Promise<void> {
      setIsLoading(true);
      setError(null);

      try {
        const token = await getAuthToken();
        const result = await getNotifications(token);

        if (cancelled) {
          return;
        }

        setNotifications(result.notifications);
        setUnreadCount(result.unreadCount);
      } catch (err) {
        if (cancelled) {
          return;
        }
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load notifications. Please try again.",
        );
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadNotifications();

    return () => {
      cancelled = true;
    };
  }, [refreshKey]);

  function handleOpenChange(nextOpen: boolean): void {
    setOpen(nextOpen);
    if (nextOpen) {
      setRefreshKey((key) => key + 1);
    }
  }

  async function handleMarkAsRead(notificationId: string): Promise<void> {
    if (markingId || isMarkingAll) {
      return;
    }

    const target = notifications.find((item) => item._id === notificationId);
    if (!target || target.isRead) {
      return;
    }

    setMarkingId(notificationId);

    try {
      const token = await getAuthToken();
      const updated = await markNotificationAsRead(notificationId, token);

      setNotifications((current) =>
        current.map((item) => (item._id === updated._id ? updated : item)),
      );
      setUnreadCount((count) => Math.max(0, count - 1));
      toast.success("Notification marked as read.");
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Failed to mark notification as read. Please try again.",
      );
    } finally {
      setMarkingId(null);
    }
  }

  async function handleMarkAllAsRead(): Promise<void> {
    if (isMarkingAll || markingId || unreadCount === 0) {
      return;
    }

    setIsMarkingAll(true);

    try {
      const token = await getAuthToken();
      const result = await markAllNotificationsAsRead(token);
      const readAt = new Date().toISOString();

      setNotifications((current) =>
        current.map((item) =>
          item.isRead
            ? item
            : { ...item, isRead: true, readAt: item.readAt ?? readAt },
        ),
      );
      setUnreadCount(0);
      toast.success(
        result.modifiedCount > 0
          ? "All notifications marked as read."
          : "All notifications are already read.",
      );
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Failed to mark all notifications as read. Please try again.",
      );
    } finally {
      setIsMarkingAll(false);
    }
  }

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger
        type="button"
        aria-label={
          unreadCount > 0
            ? `Notifications, ${unreadCount} unread`
            : "Notifications"
        }
        className={cn(
          "relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full",
          "text-[var(--brand-charcoal)] transition-colors duration-150",
          "hover:bg-[var(--brand-sage)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)] focus-visible:ring-offset-2",
          "data-popup-open:bg-[var(--brand-sage)]",
        )}
      >
        <BellIcon className="h-[18px] w-[18px]" aria-hidden="true" />
        {unreadCount > 0 ? (
          <span
            aria-hidden="true"
            className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[var(--brand-copper)] px-1 text-[10px] font-bold leading-none text-white shadow-sm"
          >
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        ) : null}
      </PopoverTrigger>

      <PopoverContent
        align="end"
        side="bottom"
        sideOffset={8}
        className="w-[22rem] max-w-[calc(100vw-1.5rem)] gap-0 overflow-hidden rounded-xl border border-[var(--brand-sage)] bg-white p-0 text-[var(--brand-charcoal)] shadow-xl shadow-[var(--brand-charcoal)]/10"
      >
        <div className="flex items-start justify-between gap-2 border-b border-[var(--brand-sage)] px-4 py-3">
          <div className="min-w-0">
            <PopoverTitle className="text-sm font-semibold text-[var(--brand-charcoal)]">
              Notifications
            </PopoverTitle>
            <PopoverDescription className="mt-0.5 text-xs font-medium text-[var(--brand-charcoal)]/60">
              {unreadCount > 0
                ? `${unreadCount} unread`
                : "You're all caught up"}
            </PopoverDescription>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => void handleMarkAllAsRead()}
            disabled={isLoading || Boolean(error) || isMarkingAll || unreadCount === 0}
            className="shrink-0 px-2 text-xs font-semibold text-[var(--brand-pine)] hover:bg-[var(--brand-sage)]/60 hover:text-[var(--brand-pine)]"
          >
            {isMarkingAll ? (
              <Loader2Icon className="size-3 animate-spin" aria-hidden="true" />
            ) : null}
            Mark all as read
          </Button>
        </div>

        {isLoading ? (
          <div
            className="space-y-4 px-4 py-4"
            aria-busy="true"
            aria-label="Loading notifications"
          >
            {[0, 1, 2].map((item) => (
              <div key={item} className="flex items-start gap-3">
                <Skeleton className="h-8 w-8 shrink-0 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-3.5 w-2/3" />
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-2.5 w-24" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center px-6 py-8 text-center">
            <span
              className="flex h-11 w-11 items-center justify-center rounded-full bg-red-50 text-red-600"
              aria-hidden="true"
            >
              <XCircleIcon className="h-5 w-5" />
            </span>
            <p className="mt-3 text-sm font-semibold text-[var(--brand-charcoal)]">
              Couldn&apos;t load notifications
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[var(--brand-charcoal)]/65">
              {error}
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setRefreshKey((key) => key + 1)}
              className="mt-4 border-[var(--brand-pine)] text-[var(--brand-pine)] hover:bg-[var(--brand-pine)] hover:text-[var(--brand-ivory)]"
            >
              <RefreshCwIcon className="size-3.5" aria-hidden="true" />
              Try again
            </Button>
          </div>
        ) : notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-10 text-center">
            <span
              className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--brand-sage)] text-[var(--brand-pine)]"
              aria-hidden="true"
            >
              <BellOffIcon className="h-5 w-5" />
            </span>
            <p className="mt-3 text-sm font-semibold text-[var(--brand-charcoal)]">
              No notifications yet
            </p>
            <p className="mt-1 max-w-xs text-xs leading-relaxed text-[var(--brand-charcoal)]/65">
              Updates about your listings, orders, and account will appear
              here.
            </p>
          </div>
        ) : (
          <ul
            className="max-h-[min(24rem,65vh)] divide-y divide-[var(--brand-sage)]/70 overflow-y-auto overscroll-contain"
            aria-label="Notifications"
          >
            {notifications.map((notification) => {
              const visual =
                NOTIFICATION_VISUALS[notification.type] ?? FALLBACK_VISUAL;
              const VisualIcon = visual.icon;
              const isMarking = markingId === notification._id;

              return (
                <li
                  key={notification._id}
                  className={cn(
                    "px-4 py-3 transition-colors",
                    !notification.isRead && "bg-[var(--brand-ivory)]/60",
                  )}
                >
                  <div className="flex items-start gap-3">
                    <span
                      className={cn(
                        "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
                        visual.className,
                      )}
                      aria-hidden="true"
                    >
                      <VisualIcon className="h-4 w-4" />
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p
                          className={cn(
                            "break-words text-sm leading-snug text-[var(--brand-charcoal)]",
                            !notification.isRead && "font-semibold",
                          )}
                        >
                          {notification.title}
                        </p>
                        {!notification.isRead ? (
                          <span className="mt-0.5 shrink-0 rounded-full bg-[var(--brand-copper)]/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[var(--brand-copper)]">
                            Unread
                          </span>
                        ) : null}
                      </div>

                      <p className="mt-1 break-words text-xs leading-relaxed text-[var(--brand-charcoal)]/70">
                        {notification.message}
                      </p>

                      <div className="mt-2 flex items-center justify-between gap-2">
                        <time
                          dateTime={notification.createdAt}
                          className="text-[11px] font-medium text-[var(--brand-charcoal)]/50"
                        >
                          {formatNotificationTimestamp(
                            notification.createdAt,
                          )}
                        </time>
                        {!notification.isRead ? (
                          <Button
                            type="button"
                            variant="ghost"
                            size="xs"
                            onClick={() =>
                              void handleMarkAsRead(notification._id)
                            }
                            disabled={
                              isMarking || isMarkingAll || markingId !== null
                            }
                            className="h-6 px-1.5 text-[11px] font-semibold text-[var(--brand-pine)] hover:bg-[var(--brand-sage)]/60 hover:text-[var(--brand-pine)]"
                          >
                            {isMarking ? (
                              <Loader2Icon
                                className="size-3 animate-spin"
                                aria-hidden="true"
                              />
                            ) : null}
                            Mark as read
                          </Button>
                        ) : null}
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </PopoverContent>
    </Popover>
  );
}
