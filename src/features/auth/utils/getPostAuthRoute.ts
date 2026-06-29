import { ROUTES } from "@/shared/constants/routes";
import type { UserType } from "@/features/auth/types";

export function getPostAuthRoute(userType: UserType): string {
  if (userType === "driver") {
    return ROUTES.courier;
  }
  if (userType === "merchant") {
    return ROUTES.merchant;
  }
  return ROUTES.merchant;
}
