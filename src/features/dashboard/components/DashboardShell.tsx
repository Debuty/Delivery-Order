"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { DashboardNavbar } from "@/features/dashboard/components/DashboardNavbar";
import { DashboardSidebar } from "@/features/dashboard/components/DashboardSidebar";
import { getDashboardRole } from "@/features/dashboard/utils/getDashboardRole";
import { AuthHydrator } from "@/providers/AuthHydrator";
import { ROUTES } from "@/shared/constants/routes";

type DashboardShellProps = {
  children: ReactNode;
};

function getPageTitle(pathname: string, t: (key: string) => string): string {
  if (pathname.startsWith(ROUTES.courier)) {
    return t("marketplace.courier.title");
  }
  if (pathname.startsWith(ROUTES.merchant)) {
    return t("marketplace.merchant.title");
  }
  return t("dashboard.defaultTitle");
}

export function DashboardShell({ children }: DashboardShellProps) {
  const { t } = useTranslation();
  const pathname = usePathname();
  const role = getDashboardRole(pathname);
  const pageTitle = getPageTitle(pathname, t);

  return (
    <>
      <AuthHydrator />
      <div className="flex min-h-screen bg-slate-50">
        <DashboardSidebar role={role} />
        <div className="flex min-w-0 flex-1 flex-col">
          <DashboardNavbar title={pageTitle} />
          <main className="flex-1 overflow-auto p-6">{children}</main>
        </div>
      </div>
    </>
  );
}
