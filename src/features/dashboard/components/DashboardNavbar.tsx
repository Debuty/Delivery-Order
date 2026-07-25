"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import { useLogoutMutation } from "@/features/auth/api/authApi";
import i18n from "@/i18n";
import { ROUTES } from "@/shared/constants/routes";
import { ChevronDownIcon, MenuIcon, NotificationIcon } from "@/shared/icons";
import type { RootState } from "@/shared/store";

type DashboardNavbarProps = {
  title: string;
  onOpenSidebar: () => void;
};

function getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function DashboardNavbar({ title, onOpenSidebar }: DashboardNavbarProps) {
  const { t } = useTranslation();
  const router = useRouter();
  const menuRef = useRef<HTMLDivElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [logout, { isLoading: isLoggingOut }] = useLogoutMutation();
  const user = useSelector((state: RootState) => state.auth.user);
  const initials = user ? getInitials(user.fullName) : "?";
  const isArabic = i18n.language === "ar";

  useEffect(() => {
    if (!menuOpen) return;

    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [menuOpen]);

  async function handleLogout() {
    setMenuOpen(false);
    await logout().unwrap().catch(() => undefined);
    router.push(ROUTES.login);
  }

  function handleLanguageSwitch() {
    const nextLanguage = isArabic ? "en" : "ar";
    void i18n.changeLanguage(nextLanguage);
    setMenuOpen(false);
  }

  return (
    <header className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 sm:px-6">
      <div className="flex min-w-0 items-center gap-2">
        <button
          type="button"
          onClick={onOpenSidebar}
          aria-label={t("dashboard.openMenu")}
          className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-50 hover:text-slate-700 lg:hidden"
        >
          <MenuIcon className="h-5 w-5" />
        </button>
        <h1 className="truncate text-lg font-bold text-slate-900 sm:text-xl">
          {title}
        </h1>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <button
          type="button"
          aria-label="Notifications"
          className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-50 hover:text-slate-700"
        >
          <NotificationIcon className="h-5 w-5" />
        </button>

        <div ref={menuRef} className="relative border-s border-slate-200 ps-3">
          <button
            type="button"
            aria-label="Profile menu"
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            onClick={() => setMenuOpen((open) => !open)}
            className="flex items-center gap-2 rounded-lg px-1 py-1 transition hover:bg-slate-50"
          >
            <span
              className="flex h-9 w-9 items-center justify-center rounded-full bg-violet-100 text-sm font-semibold text-violet-700"
              aria-hidden
            >
              {initials}
            </span>
            <span className="text-slate-500">
              <ChevronDownIcon
                className={`h-4 w-4 transition-transform ${menuOpen ? "rotate-180" : ""}`}
              />
            </span>
          </button>

          {menuOpen ? (
            <div
              role="menu"
              className="absolute inset-e-0 top-full z-50 mt-2 w-48 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-lg"
            >
              <button 
                type="button"
                role="menuitem"
                onClick={handleLanguageSwitch}
                className="w-full px-4 py-2.5 text-start text-sm text-slate-700 transition hover:bg-slate-50"
              >
                {isArabic ? t("common.switchToEnglish") : t("common.switchToArabic")}
              </button>
              <button
                type="button"
                role="menuitem"
                disabled={isLoggingOut}
                onClick={() => void handleLogout()}
                className="w-full px-4 py-2.5 text-start text-sm text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {t("marketplace.actions.logout")}
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
