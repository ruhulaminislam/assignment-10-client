"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { getMySellerApplication, type SellerApplication } from "@/lib/api";
import { ApplySellerDialog } from "./apply-seller-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Store,
  CheckCircle2,
  Clock,
  XCircle,
  TrendingUp,
  Users,
  Shield,
  Loader2,
} from "lucide-react";

async function getSellerApplicationWithToken(): Promise<SellerApplication | null> {
  const tokenResponse = (await authClient.$fetch("/token", {
    method: "GET",
  })) as {
    data?: { token?: unknown } | null;
    error?: { status?: number; message?: string } | null;
  };

  const tokenValue = tokenResponse.data?.token;
  if (typeof tokenValue !== "string" || !tokenValue) {
    throw new Error("Authentication token not available");
  }

  return getMySellerApplication(tokenValue);
}

async function isSellerSession(): Promise<boolean> {
  const sessionResponse = (await authClient.$fetch("/get-session", {
    method: "GET",
  })) as {
    data?: { user?: { role?: unknown } | null } | null;
    error?: { status?: number; message?: string } | null;
  };

  return sessionResponse.data?.user?.role === "seller";
}

export function BecomeSellerContent(): React.JSX.Element {
  const router = useRouter();
  const [application, setApplication] = useState<SellerApplication | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const fetchApplication = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const data = await getSellerApplicationWithToken();
      setApplication(data);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to load application status. Please try again.";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;

    async function loadApplication() {
      await fetchApplication();
    }

    if (!cancelled) {
      loadApplication();
    }

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (application?.status === "approved") {
      let cancelled = false;

      async function redirectApprovedSeller() {
        try {
          const isSeller = await isSellerSession();
          if (!cancelled && isSeller) {
            router.replace("/dashboard/seller");
          }
        } catch {
          // Keep the approved application state if session verification fails.
        }
      }

      void redirectApprovedSeller();

      return () => {
        cancelled = true;
      };
    }

    if (application?.status !== "pending") {
      return;
    }

    let cancelled = false;
    let isChecking = false;

    const intervalId = window.setInterval(() => {
      if (isChecking) {
        return;
      }

      isChecking = true;

      void (async () => {
        try {
          const data = await getSellerApplicationWithToken();
          if (cancelled || !data) {
            return;
          }

          if (data.status !== "pending") {
            window.clearInterval(intervalId);
            setApplication(data);
          }
        } catch {
          // Ignore transient polling errors and keep the pending state visible.
        } finally {
          isChecking = false;
        }
      })();
    }, 5000);

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
    };
  }, [application?.status, router]);

  const handleSuccess = () => {
    fetchApplication();
  };

  const getStatusBadge = (status: SellerApplication["status"]) => {
    switch (status) {
      case "pending":
        return (
          <Badge
            variant="secondary"
            className="bg-amber-100 text-amber-800 hover:bg-amber-100"
          >
            <Clock className="mr-1 h-3 w-3" />
            Pending Review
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
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-[var(--brand-pine)]" />
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  // If application exists, show status
  if (application) {
    return (
      <div className="space-y-6">
        {/* Status Card */}
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between">
              <div>
                <CardTitle className="text-xl">
                  Your Seller Application
                </CardTitle>
                <CardDescription className="mt-1">
                  Submitted on{" "}
                  {new Date(application.createdAt).toLocaleDateString()}
                </CardDescription>
              </div>
              {getStatusBadge(application.status)}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Status-specific messages */}
            {application.status === "pending" && (
              <Alert>
                <Clock className="h-4 w-4" />
                <AlertDescription>
                  Your application is currently under review. We'll notify you
                  once our team has made a decision. This usually takes 1-3
                  business days.
                </AlertDescription>
              </Alert>
            )}

            {application.status === "approved" && (
              <Alert className="border-green-200 bg-green-50">
                <CheckCircle2 className="h-4 w-4 text-green-600" />
                <AlertDescription className="text-green-800">
                  Congratulations! Your seller application has been approved.
                  You can now start creating listings and selling on Bechedaw.com.
                </AlertDescription>
              </Alert>
            )}

            {application.status === "rejected" && (
              <Alert variant="destructive">
                <XCircle className="h-4 w-4" />
                <AlertDescription>
                  Unfortunately, your application was not approved at this time.
                  Please contact support if you have questions or would like to
                  reapply.
                </AlertDescription>
              </Alert>
            )}

            {/* Application Details */}
            <div className="rounded-lg border border-[var(--brand-sage)] bg-[var(--brand-sage)]/20 p-4 space-y-3">
              <div>
                <p className="text-sm font-medium text-[var(--brand-charcoal)]/60">
                  Business Name
                </p>
                <p className="text-base font-medium text-[var(--brand-charcoal)]">
                  {application.businessName}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-[var(--brand-charcoal)]/60">
                  Business Description
                </p>
                <p className="text-sm text-[var(--brand-charcoal)]">
                  {application.businessDescription}
                </p>
              </div>
              {application.reviewedAt && (
                <div>
                  <p className="text-sm font-medium text-[var(--brand-charcoal)]/60">
                    Reviewed On
                  </p>
                  <p className="text-sm text-[var(--brand-charcoal)]">
                    {new Date(application.reviewedAt).toLocaleDateString()}
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // No application exists - show benefits and apply button
  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <Card className="border-[var(--brand-pine)] bg-gradient-to-br from-[var(--brand-sage)] to-white">
        <CardContent className="p-8">
          <div className="flex flex-col items-center text-center space-y-4">
            <div className="rounded-full bg-[var(--brand-pine)] p-4">
              <Store className="h-8 w-8 text-white" />
            </div>
            <div className="space-y-2">
              <h2
                className="text-3xl font-bold text-[var(--brand-charcoal)]"
                style={{ fontFamily: "var(--font-heading)" }}
              >
                Start Selling on Bechedaw.com
              </h2>
              <p className="text-[var(--brand-charcoal)]/70 max-w-2xl">
                Join our trusted community of sellers and reach thousands of
                buyers looking for quality pre-owned goods. Apply now to become
                a verified seller.
              </p>
            </div>
            <Button
              size="lg"
              className="bg-[var(--brand-pine)] hover:bg-[var(--brand-pine)]/90"
              onClick={() => setIsDialogOpen(true)}
            >
              <Store className="mr-2 h-5 w-5" />
              Apply to Become a Seller
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Benefits Section */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader>
            <div className="rounded-full bg-[var(--brand-sage)] p-3 w-fit">
              <TrendingUp className="h-6 w-6 text-[var(--brand-pine)]" />
            </div>
            <CardTitle className="text-lg">Grow Your Business</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>
              Reach a large audience of buyers actively searching for pre-owned
              goods. List unlimited products and grow your sales.
            </CardDescription>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="rounded-full bg-[var(--brand-sage)] p-3 w-fit">
              <Users className="h-6 w-6 text-[var(--brand-pine)]" />
            </div>
            <CardTitle className="text-lg">Trusted Community</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>
              Join a verified community of sellers. Build your reputation
              through ratings and reviews from satisfied buyers.
            </CardDescription>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="rounded-full bg-[var(--brand-sage)] p-3 w-fit">
              <Shield className="h-6 w-6 text-[var(--brand-pine)]" />
            </div>
            <CardTitle className="text-lg">Secure Payments</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>
              Accept secure online payments through our integrated payment
              gateway. Get paid safely and on time.
            </CardDescription>
          </CardContent>
        </Card>
      </div>

      {/* How It Works Section */}
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">How It Works</CardTitle>
          <CardDescription>
            Follow these simple steps to start selling
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex gap-4">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--brand-pine)] text-white font-semibold">
                1
              </div>
              <div>
                <p className="font-medium text-[var(--brand-charcoal)]">
                  Submit Your Application
                </p>
                <p className="text-sm text-[var(--brand-charcoal)]/70">
                  Fill out the seller application form with your business
                  details and verification documents.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--brand-pine)] text-white font-semibold">
                2
              </div>
              <div>
                <p className="font-medium text-[var(--brand-charcoal)]">
                  Wait for Approval
                </p>
                <p className="text-sm text-[var(--brand-charcoal)]/70">
                  Our team reviews your application, typically within 1-3
                  business days.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--brand-pine)] text-white font-semibold">
                3
              </div>
              <div>
                <p className="font-medium text-[var(--brand-charcoal)]">
                  Start Selling
                </p>
                <p className="text-sm text-[var(--brand-charcoal)]/70">
                  Once approved, create listings, manage inventory, and start
                  selling to our community of buyers.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Apply Dialog */}
      <ApplySellerDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        onSuccess={handleSuccess}
      />
    </div>
  );
}
