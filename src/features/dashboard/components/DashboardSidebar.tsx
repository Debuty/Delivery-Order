"use client";

import { Dialog, DialogPanel, DialogTitle } from "@headlessui/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { sidebarNavigation } from "@/features/dashboard/config/sidebarNav";
import type { DashboardRole } from "@/features/dashboard/types";
import { PostLoadModal } from "@/features/marketplace/components/PostLoadModal/PostLoadModal";
import { CloseIcon, PackageIcon, PlusIcon } from "@/shared/icons";
import { ROUTES } from "@/shared/constants/routes";

type DashboardSidebarProps = {
  role: DashboardRole;
  mobileOpen: boolean;
  onMobileClose: () => void;
};

function AppLogo() {
  return (
    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white">
      <PackageIcon className="h-4 w-4" />
    </span>
  );
}

function isNavItemActive(pathname: string, href: string): boolean {
  if (href === ROUTES.courier) {
    return pathname === ROUTES.courier;
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

type SidebarPanelProps = {
  role: DashboardRole;
  onNavigate?: () => void;
  onPostLoad: () => void;
  showCloseButton?: boolean;
  onClose?: () => void;
};

function SidebarPanel({
  role,
  onNavigate,
  onPostLoad,
  showCloseButton = false,
  onClose,
}: SidebarPanelProps) {
  const { t } = useTranslation();
  const pathname = usePathname();
  const items = sidebarNavigation[role];

  return (
    <div className="flex h-full w-64 flex-col bg-white">
      <div className="border-b border-slate-100 px-5 py-5">
        <div className="flex items-start justify-between gap-3">
          <div>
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
          {showCloseButton ? (
            <button
              type="button"
              onClick={onClose}
              aria-label={t("dashboard.closeMenu")}
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-50 hover:text-slate-600"
            >
              <CloseIcon className="h-5 w-5" />
            </button>
          ) : null}
        </div>
      </div>

      <nav className="flex-1 px-3 py-4" aria-label={t("dashboard.sidebarNav")}>
        <ul className="space-y-1">
          {items.map((item) => {
            const active = isNavItemActive(pathname, item.href);

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={`block w-full rounded-lg px-3 py-2.5 text-start text-sm font-medium transition ${
                    active
                      ? "bg-violet-50 text-violet-700"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  {t(`dashboard.nav.${item.labelKey}`)}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {role === "merchant" ? (
        <div className="border-t border-slate-100 p-4">
          <button
            type="button"
            onClick={onPostLoad}
            className="cursor-pointer flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-violet-700"
          >
            <PlusIcon className="h-4 w-4" />
            {t("dashboard.postLoad")}
          </button>
        </div>
      ) : null}
    </div>
  );
}

export function DashboardSidebar({
  role,
  mobileOpen,
  onMobileClose,
}: DashboardSidebarProps) {
  const { t } = useTranslation();
  const [postLoadOpen, setPostLoadOpen] = useState(false);

  function handlePostLoad() {
    onMobileClose();
    setPostLoadOpen(true);
  }

  return (
    <>
      <aside className="hidden w-64 shrink-0 border-e border-slate-200 bg-white lg:flex lg:flex-col">
        <SidebarPanel role={role} onPostLoad={() => setPostLoadOpen(true)} />
      </aside>

      <Dialog
        open={mobileOpen}
        onClose={onMobileClose}
        className="relative z-50 lg:hidden"
      >
        <div className="fixed inset-0 bg-slate-900/40" aria-hidden="true" />

        <div className="fixed inset-0 flex justify-start">
          <DialogPanel className="flex h-full max-w-[85vw] shadow-xl">
            <DialogTitle className="sr-only">
              {t("dashboard.sidebarNav")}
            </DialogTitle>
            <SidebarPanel
              role={role}
              showCloseButton
              onClose={onMobileClose}
              onNavigate={onMobileClose}
              onPostLoad={handlePostLoad}
            />
          </DialogPanel>
        </div>
      </Dialog>

      {role === "merchant" ? (
        <PostLoadModal
          open={postLoadOpen}
          onClose={() => setPostLoadOpen(false)}
        />
      ) : null}
    </>
  );
}
