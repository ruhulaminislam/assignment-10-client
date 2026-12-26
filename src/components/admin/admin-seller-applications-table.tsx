"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  CheckCircle2,
  Clock,
  XCircle,
  EyeIcon,
  FileText,
  PencilIcon,
  ShieldCheckIcon,
  ShieldOffIcon,
} from "lucide-react";
import type { AdminSellerApplication } from "@/lib/api";

interface AdminSellerApplicationsTableProps {
  applications: AdminSellerApplication[];
  onUpdateStatus?: (application: AdminSellerApplication) => void;
  onBanApplicant?: (application: AdminSellerApplication) => void;
  onViewDetails?: (application: AdminSellerApplication) => void;
}

function getStatusBadge(status: AdminSellerApplication["status"]) {
  switch (status) {
    case "pending":
      return (
        <Badge
          variant="secondary"
          className="bg-amber-100 text-amber-800 hover:bg-amber-100"
        >
          <Clock className="mr-1 h-3 w-3" />
          Pending
        </Badge>
      );
    case "approved":
      return (
        <Badge
          variant="default"
          className="bg-green-100 text-green-800 hover:bg-green-100"
        >
          <CheckCircle2 className="mr-1 h-3 w-3" />
          Approved
        </Badge>
      );
    case "rejected":
      return (
        <Badge
          variant="destructive"
          className="bg-red-100 text-red-800 hover:bg-red-100"
        >
          <XCircle className="mr-1 h-3 w-3" />
          Rejected
        </Badge>
      );
  }
}

export function AdminSellerApplicationsTable({
  applications,
  onUpdateStatus,
  onBanApplicant,
  onViewDetails,
}: AdminSellerApplicationsTableProps): React.JSX.Element {
  return (
    <div className="rounded-xl border border-[var(--brand-sage)] bg-white overflow-hidden">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-[var(--brand-sage)] hover:bg-[var(--brand-sage)]">
              <TableHead className="font-semibold text-[var(--brand-charcoal)]">
                Applicant
              </TableHead>
              <TableHead className="font-semibold text-[var(--brand-charcoal)]">
                Business Name
              </TableHead>
              <TableHead className="font-semibold text-[var(--brand-charcoal)]">
                Status
              </TableHead>
              <TableHead className="font-semibold text-[var(--brand-charcoal)]">
                Applied On
              </TableHead>
              <TableHead className="font-semibold text-[var(--brand-charcoal)]">
                Document
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {applications.map((application) => (
              <TableRow key={application._id}>
                <TableCell>
                  <div>
                    <p className="font-medium text-[var(--brand-charcoal)]">
                      {application.applicant.name}
                    </p>
                    <p className="text-sm text-[var(--brand-charcoal)]/60">
                      {application.applicant.email}
                    </p>
                  </div>
                </TableCell>
                <TableCell>
                  <div>
                    <p className="font-medium text-[var(--brand-charcoal)]">
                      {application.businessName}
                    </p>
                    <p className="text-sm text-[var(--brand-charcoal)]/60 line-clamp-1">
                      {application.businessDescription}
                    </p>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap items-center gap-2">
                    {getStatusBadge(application.status)}
                    {onUpdateStatus && (
                      <Button
                        type="button"
                        variant="outline"
                        size="xs"
                        onClick={() => onUpdateStatus(application)}
                        className="border-[var(--brand-sage)] bg-white text-[var(--brand-charcoal)] hover:bg-[var(--brand-sage)]/30"
                        aria-label={`Update application status for ${application.applicant.name}`}
                      >
                        <PencilIcon className="h-3 w-3" aria-hidden="true" />
                        Update Status
                      </Button>
                    )}
                    {onBanApplicant &&
                      application.status === "approved" && (
                        <Button
                          type="button"
                          variant="outline"
                          size="xs"
                          onClick={() => onBanApplicant(application)}
                          className={
                            application.applicant.isBanned
                              ? "border-emerald-200 bg-white text-emerald-700 hover:bg-emerald-50"
                              : "border-red-200 bg-white text-red-700 hover:bg-red-50"
                          }
                          aria-label={`${
                            application.applicant.isBanned ? "Unban" : "Ban"
                          } ${application.applicant.name}`}
                        >
                          {application.applicant.isBanned ? (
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
                          {application.applicant.isBanned ? "Unban" : "Ban"}
                        </Button>
                      )}
                    {onViewDetails && application.status === "approved" && (
                      <Button
                        type="button"
                        variant="outline"
                        size="xs"
                        onClick={() => onViewDetails(application)}
                        className="border-[var(--brand-pine)]/30 bg-white text-[var(--brand-pine)] hover:bg-[var(--brand-pine)]/10"
                        aria-label={`View details for ${application.applicant.name}`}
                      >
                        <EyeIcon className="h-3 w-3" aria-hidden="true" />
                        View Details
                      </Button>
                    )}
                  </div>
                </TableCell>
                <TableCell className="text-sm text-[var(--brand-charcoal)]/60">
                  {new Date(application.createdAt).toLocaleDateString()}
                </TableCell>
                <TableCell>
                  <a
                    href={application.nidOrDocument}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-sm text-[var(--brand-pine)] hover:underline"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    View
                  </a>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
