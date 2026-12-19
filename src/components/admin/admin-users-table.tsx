import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ShieldCheckIcon, ShieldOffIcon } from "lucide-react";
import type { AdminUserListItem } from "@/lib/api";

interface AdminUsersTableProps {
  users: AdminUserListItem[];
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
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
