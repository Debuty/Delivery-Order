"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";
import { sidebarNavigation } from "@/features/dashboard/config/sidebarNav";
import type { DashboardRole } from "@/features/dashboard/types";
import { PostLoadModal } from "@/features/marketplace/components/PostLoadModal/PostLoadModal";
import { PackageIcon, PlusIcon } from "@/shared/icons";

type DashboardSidebarProps = {
  role: DashboardRole;
};

function AppLogo() {
  return (
    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white">
      <PackageIcon className="h-4 w-4" />
    </span>
  );
}

export function DashboardSidebar({ role }: DashboardSidebarProps) {
  const { t } = useTranslation();
  const items = sidebarNavigation[role];
  const [postLoadOpen, setPostLoadOpen] = useState(false);

  return (
    <>
      <aside className="flex w-64 shrink-0 flex-col border-r border-slate-200 bg-white">
        <div className="border-b border-slate-100 px-5 py-5">
          <div className="flex items-center gap-3">
            <AppLogo />
            <span className="text-lg font-bold tracking-tight text-slate-900">
              {t("dashboard.appName")}
            </span>
          </div>
          <p className="mt-3 text-[11px] font-semibold uppercase tracking-widest text-slate-400">
            {t(`dashboard.roles.${role}`)}
          </p>
        </div>

        <nav className="flex-1 px-3 py-4" aria-label={t("dashboard.sidebarNav")}>
          <ul className="space-y-1">
            {items.map((item) => (
              <li key={item.name}>
                <button
                  type="button"
                  onClick={item.onClick}
                  className="w-full rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
                >
                  {item.name}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        {role === "merchant" ? (
          <div className="border-t border-slate-100 p-4">
            <button
              type="button"
              onClick={() => setPostLoadOpen(true)}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-violet-700"
            >
              <PlusIcon className="h-4 w-4" />
              {t("dashboard.postLoad")}
            </button>
          </div>
        ) : null}
      </aside>

      {role === "merchant" ? (
        <PostLoadModal open={postLoadOpen} onClose={() => setPostLoadOpen(false)} />
      ) : null}
    </>
  );
}
