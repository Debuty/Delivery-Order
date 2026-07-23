import { ROUTES } from "@/shared/constants/routes";
import type { UserType } from "@/features/auth/types";

export function getPostAuthRoute(userType: UserType): string {
  return userType === "driver" ? ROUTES.courier : ROUTES.merchant;
}
