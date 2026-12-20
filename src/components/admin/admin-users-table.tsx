import Link from "next/link";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
  EyeIcon,
  ShieldCheckIcon,
  ShieldOffIcon,
  StoreIcon,
} from "lucide-react";
import type { AdminUserListItem } from "@/lib/api";

interface AdminUsersTableProps {
  users: AdminUserListItem[];
  onBanUser?: (user: AdminUserListItem) => void;
  onPromoteUser?: (user: AdminUserListItem) => void;
}

function formatDate(isoString: string): string {
  const date = new Date(isoString);
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

export function AdminUsersTable({
  users,
  onBanUser,
  onPromoteUser,
}: AdminUsersTableProps): React.JSX.Element {
  return (
    <div className="rounded-xl border border-[var(--brand-sage)] bg-white overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-[var(--brand-sage)]/30 hover:bg-[var(--brand-sage)]/30">
            <TableHead className="font-semibold text-[var(--brand-charcoal)]">
              Name
            </TableHead>
            <TableHead className="font-semibold text-[var(--brand-charcoal)]">
              Email
            </TableHead>
            <TableHead className="font-semibold text-[var(--brand-charcoal)] text-center">
              Status
            </TableHead>
            <TableHead className="font-semibold text-[var(--brand-charcoal)] text-center">
              Joined
            </TableHead>
            <TableHead className="font-semibold text-[var(--brand-charcoal)] text-right">
              Actions
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((user) => (
            <TableRow
              key={user._id}
              className="border-[var(--brand-sage)] hover:bg-[var(--brand-sage)]/10"
            >
              <TableCell className="font-medium text-[var(--brand-charcoal)]">
                {user.name}
              </TableCell>
              <TableCell className="text-[var(--brand-charcoal)]/70">
                {user.email}
              </TableCell>
              <TableCell className="text-center">
                {user.isBanned ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-red-100 px-2.5 py-1 text-xs font-medium text-red-700">
                    <ShieldOffIcon className="h-3 w-3" aria-hidden="true" />
                    Banned
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-medium text-emerald-700">
                    <ShieldCheckIcon className="h-3 w-3" aria-hidden="true" />
                    Active
                  </span>
                )}
              </TableCell>
              <TableCell className="text-center text-[var(--brand-charcoal)]/60 text-sm">
                {formatDate(user.createdAt)}
              </TableCell>
              <TableCell className="text-right">
                <div className="flex flex-wrap items-center justify-end gap-2">
                  <Link
                    href={`/dashboard/admin/users/${encodeURIComponent(user._id)}`}
                    aria-label={`View details for ${user.name}`}
                    className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-[var(--brand-sage)] bg-white px-2.5 text-xs font-medium text-[var(--brand-charcoal)] transition-colors duration-150 hover:border-[var(--brand-pine)]/40 hover:bg-[var(--brand-sage)]/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)] focus-visible:ring-offset-2"
                  >
                    <EyeIcon className="h-3.5 w-3.5" aria-hidden="true" />
                    View Details
                  </Link>
                  {onBanUser && (
                    <Button
                      type="button"
                      variant="outline"
                      size="xs"
                      onClick={() => onBanUser(user)}
                      className={
                        user.isBanned
                          ? "border-emerald-200 bg-white text-emerald-700 hover:bg-emerald-50"
                          : "border-red-200 bg-white text-red-700 hover:bg-red-50"
                      }
                      aria-label={`${user.isBanned ? "Unban" : "Ban"} ${user.name}`}
                    >
                      {user.isBanned ? (
                        <ShieldCheckIcon className="h-3 w-3" aria-hidden="true" />
                      ) : (
                        <ShieldOffIcon className="h-3 w-3" aria-hidden="true" />
                      )}
                      {user.isBanned ? "Unban" : "Ban"}
                    </Button>
                  )}
                  {onPromoteUser && user.role === "user" && (
                    <Button
                      type="button"
                      variant="outline"
                      size="xs"
                      onClick={() => onPromoteUser(user)}
                      className="border-[var(--brand-sage)] bg-white text-[var(--brand-charcoal)] hover:bg-[var(--brand-sage)]/30"
                      aria-label={`Promote ${user.name} to seller`}
                    >
                      <StoreIcon className="h-3 w-3" aria-hidden="true" />
                      Promote
                    </Button>
                  )}
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
