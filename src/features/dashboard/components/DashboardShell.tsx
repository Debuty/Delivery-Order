"use client";

import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { DashboardNavbar } from "@/features/dashboard/components/DashboardNavbar";
import { DashboardSidebar } from "@/features/dashboard/components/DashboardSidebar";
import type { DashboardRole } from "@/features/dashboard/types";
import { ROUTES } from "@/shared/constants/routes";

type DashboardShellProps = {
  role: DashboardRole;
  children: ReactNode;
};

function getPageTitle(pathname: string, t: (key: string) => string): string {
  if (pathname.startsWith(ROUTES.courierBids)) {
    return t("marketplace.courier.myBidsPage.title");
  }
  if (pathname.startsWith(ROUTES.courier)) {
    return t("marketplace.courier.marketplace.title");
  }
  if (pathname.startsWith(ROUTES.merchant)) {
    return t("marketplace.merchant.title");
  }
  return t("dashboard.defaultTitle");
}

export function DashboardShell({ role, children }: DashboardShellProps) {
  const { t } = useTranslation();
  const pathname = usePathname();
  const pageTitle = getPageTitle(pathname, t);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-slate-50">
      <DashboardSidebar
        role={role}
        mobileOpen={mobileSidebarOpen}
        onMobileClose={() => setMobileSidebarOpen(false)}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <DashboardNavbar
          title={pageTitle}
          onOpenSidebar={() => setMobileSidebarOpen(true)}
        />
        <main className="flex-1 overflow-auto p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
