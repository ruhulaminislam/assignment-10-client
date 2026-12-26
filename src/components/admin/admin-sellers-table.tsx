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
  ClockIcon,
  CheckCircle2Icon,
  XCircleIcon,
  ShieldCheckIcon,
  ShieldOffIcon,
  BriefcaseIcon,
  EyeIcon,
  PencilIcon,
} from "lucide-react";
import type { AdminSellerListItem } from "@/lib/api";

interface AdminSellersTableProps {
  sellers: AdminSellerListItem[];
  onUpdateStatus?: (seller: AdminSellerListItem) => void;
  onBanSeller?: (seller: AdminSellerListItem) => void;
  onViewDetails?: (seller: AdminSellerListItem) => void;
}

function formatDate(isoString: string): string {
  const date = new Date(isoString);
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

function getStatusBadge(status: string): React.JSX.Element {
  if (status === "approved") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-medium text-emerald-700">
        <CheckCircle2Icon className="h-3 w-3" aria-hidden="true" />
        Approved
      </span>
    );
  }

  if (status === "pending") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-700">
        <ClockIcon className="h-3 w-3" aria-hidden="true" />
        Pending
      </span>
    );
  }

  if (status === "rejected") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-red-100 px-2.5 py-1 text-xs font-medium text-red-700">
        <XCircleIcon className="h-3 w-3" aria-hidden="true" />
        Rejected
      </span>
    );
  }

  return <span className="text-[var(--brand-charcoal)]/60">{status}</span>;
}

export function AdminSellersTable({
  sellers,
  onUpdateStatus,
  onBanSeller,
  onViewDetails,
}: AdminSellersTableProps): React.JSX.Element {
  return (
    <div className="rounded-xl border border-[var(--brand-sage)] bg-white overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-[var(--brand-sage)]/30 hover:bg-[var(--brand-sage)]/30">
            <TableHead className="font-semibold text-[var(--brand-charcoal)]">
              Seller Name
            </TableHead>
            <TableHead className="font-semibold text-[var(--brand-charcoal)]">
              Email
            </TableHead>
            <TableHead className="font-semibold text-[var(--brand-charcoal)]">
              Business Name
            </TableHead>
            <TableHead className="font-semibold text-[var(--brand-charcoal)] text-center">
              Status
            </TableHead>
            <TableHead className="font-semibold text-[var(--brand-charcoal)] text-center">
              Account
            </TableHead>
            <TableHead className="font-semibold text-[var(--brand-charcoal)] text-center">
              Joined
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sellers.map((seller) => (
            <TableRow
              key={seller._id}
              className="border-[var(--brand-sage)] hover:bg-[var(--brand-sage)]/10"
            >
              <TableCell className="font-medium text-[var(--brand-charcoal)]">
                {seller.name}
              </TableCell>
              <TableCell className="text-[var(--brand-charcoal)]/70">
                {seller.email}
              </TableCell>
              <TableCell className="text-[var(--brand-charcoal)]/80">
                {seller.businessName ? (
                  <span className="inline-flex items-center gap-1.5">
                    <BriefcaseIcon
                      className="h-3.5 w-3.5 text-[var(--brand-pine)]"
                      aria-hidden="true"
                    />
                    {seller.businessName}
                  </span>
                ) : (
                  <span className="italic text-[var(--brand-charcoal)]/40">
                    Not set
                  </span>
                )}
              </TableCell>
              <TableCell className="text-center">
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {getStatusBadge(seller.sellerStatus)}
                  {onUpdateStatus && (
                    <Button
                      type="button"
                      variant="outline"
                      size="xs"
                      onClick={() => onUpdateStatus(seller)}
                      className="border-[var(--brand-sage)] bg-white text-[var(--brand-charcoal)] hover:bg-[var(--brand-sage)]/30"
                      aria-label={`Update seller status for ${seller.name}`}
                    >
                      <PencilIcon className="h-3 w-3" aria-hidden="true" />
                      Update Status
                    </Button>
                  )}
                  {onViewDetails && seller.sellerStatus === "approved" && (
                    <Button
                      type="button"
                      variant="outline"
                      size="xs"
                      onClick={() => onViewDetails(seller)}
                      className="border-[var(--brand-pine)]/30 bg-white text-[var(--brand-pine)] hover:bg-[var(--brand-pine)]/10"
                      aria-label={`View details for ${seller.name}`}
                    >
                      <EyeIcon className="h-3 w-3" aria-hidden="true" />
                      View Details
                    </Button>
                  )}
                </div>
              </TableCell>
              <TableCell className="text-center">
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {seller.isBanned ? (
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
                  {onBanSeller && seller.sellerStatus === "approved" && (
                    <Button
                      type="button"
                      variant="outline"
                      size="xs"
                      onClick={() => onBanSeller(seller)}
                      className={
                        seller.isBanned
                          ? "border-emerald-200 bg-white text-emerald-700 hover:bg-emerald-50"
                          : "border-red-200 bg-white text-red-700 hover:bg-red-50"
                      }
                      aria-label={`${seller.isBanned ? "Unban" : "Ban"} ${seller.name}`}
                    >
                      {seller.isBanned ? (
                        <ShieldCheckIcon
                          className="h-3 w-3"
                          aria-hidden="true"
                        />
                      ) : (
                        <ShieldOffIcon
                          className="h-3 w-3"
                          aria-hidden="true"
                        />
                      )}
                      {seller.isBanned ? "Unban" : "Ban"}
                    </Button>
                  )}
                </div>
              </TableCell>
              <TableCell className="text-center text-[var(--brand-charcoal)]/60 text-sm">
                {formatDate(seller.createdAt)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
