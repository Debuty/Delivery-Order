import type { SidebarNavConfig } from "@/features/dashboard/types";
import { ROUTES } from "@/shared/constants/routes";

/**
 * Sidebar navigation items per dashboard role.
 * labelKey resolves under `dashboard.nav.*`.
 */
export const sidebarNavigation: SidebarNavConfig = {
  merchant: [],
  courier: [
    {
      labelKey: "marketplace",
      href: ROUTES.courier,
    },
    {
      labelKey: "myBids",
      href: ROUTES.courierBids,
    },
  ],
};
