import type { UserType } from "@/features/auth/types";
import type { DashboardRole } from "@/features/dashboard/types";

export function mapUserTypeToDashboardRole(userType: UserType): DashboardRole {
  return userType === "driver" ? "courier" : "merchant";
}
