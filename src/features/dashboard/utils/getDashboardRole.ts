import type { DashboardRole } from "@/features/dashboard/types";
import { ROUTES } from "@/shared/constants/routes";

export function getDashboardRole(pathname: string): DashboardRole {
  if (pathname.startsWith(ROUTES.courier)) {
    return "courier";
  }
  return "merchant";
}
