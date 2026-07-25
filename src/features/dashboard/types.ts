export type DashboardRole = "merchant" | "courier";

export type SidebarNavItem = {
  labelKey: string;
  href: string;
};

export type SidebarNavConfig = Record<DashboardRole, SidebarNavItem[]>;
  