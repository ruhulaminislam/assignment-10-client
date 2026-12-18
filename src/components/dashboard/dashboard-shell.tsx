"use client";

import * as React from "react";
import { DashboardSidebar, type DashboardSidebarUser } from "./dashboard-sidebar";
import { DashboardHeader } from "./dashboard-header";

interface DashboardShellProps {
  user: DashboardSidebarUser;
  /** Page title shown in the header. */
  title?: React.ReactNode;
  /** Role-specific nav items injected into the sidebar. */
  navItems?: React.ReactNode;
  children: React.ReactNode;
}

export function DashboardShell({
  user,
  title,
  navItems,
  children,
}: DashboardShellProps): React.JSX.Element {
  const [mobileOpen, setMobileOpen] = React.useState(false);

  return (
    <div className="flex h-full min-h-screen w-full bg-[var(--brand-ivory)]">
      {/* Sidebar */}
      <DashboardSidebar
        user={user}
        navItems={navItems}
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
      />

      {/* Main column: header + scrollable content */}
      <div className="flex flex-1 flex-col min-w-0">
        <DashboardHeader
          user={user}
          title={title}
          onMenuClick={() => setMobileOpen(true)}
        />

        <main className="flex-1 overflow-y-auto px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
