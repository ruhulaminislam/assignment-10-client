"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangleIcon, Loader2 } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import {
  ProfileSettings,
  ProfileSettingsSkeleton,
  type ProfileSettingsUser,
} from "@/components/dashboard/profile-settings";

interface ProfileSessionData {
  user?: ProfileSettingsUser | null;
}

interface ProfileSessionError {
  status?: number;
}

export default function UserProfilePage(): React.JSX.Element {
  const router = useRouter();
  // Better Auth's hook inference resolves to never with the current plugin tuple.
  const {
    data: session,
    isPending,
    error,
    refetch,
  } = authClient.useSession() as unknown as {
    data: ProfileSessionData | null;
    isPending: boolean;
    error: ProfileSessionError | null;
    refetch: () => Promise<void>;
  };

  const user = session?.user ?? null;
  const isSessionUnavailable =
    Boolean(error) && !user && error?.status !== 401;
  const shouldRedirectToLogin =
    !isPending && !isSessionUnavailable && !user;

  useEffect(() => {
    if (shouldRedirectToLogin) {
      router.replace("/login");
    }
  }, [shouldRedirectToLogin, router]);

  if (isPending) {
    return <ProfileSettingsSkeleton />;
  }

  if (isSessionUnavailable) {
    return (
      <div className="mx-auto flex w-full max-w-lg items-center justify-center py-12 sm:py-20">
        <div className="w-full rounded-xl border border-[var(--brand-sage)] bg-white p-8 text-center shadow-sm sm:p-10">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--brand-sage)]/70">
            <AlertTriangleIcon
              className="h-7 w-7 text-[var(--brand-pine)]"
              aria-hidden="true"
            />
          </div>
          <h1
            className="text-2xl font-semibold tracking-tight text-[var(--brand-charcoal)]"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            Unable to load your profile
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[var(--brand-charcoal)]/70">
            We couldn&apos;t load your session right now. Please try again.
          </p>
          <Button
            type="button"
            onClick={() => void refetch()}
            className="mt-6 h-11 rounded-lg bg-[var(--brand-pine)] px-5 text-sm font-semibold text-[var(--brand-ivory)] shadow-sm transition-all duration-150 hover:bg-[var(--brand-pine)]/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-pine)] focus-visible:ring-offset-2 active:scale-[0.99]"
          >
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto flex w-full max-w-lg flex-col items-center justify-center gap-3 py-16 text-center">
        <Loader2
          className="h-6 w-6 animate-spin text-[var(--brand-pine)]"
          aria-hidden="true"
        />
        <p className="text-sm text-[var(--brand-charcoal)]/65">
          Redirecting to login…
        </p>
      </div>
    );
  }

  return <ProfileSettings user={user} />;
}
