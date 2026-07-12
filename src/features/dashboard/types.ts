export type DashboardRole = "merchant" | "courier";

export type SidebarNavItem = {
  name: string;
  onClick: () => void;
};

export type SidebarNavConfig = Record<DashboardRole, SidebarNavItem[]>;
