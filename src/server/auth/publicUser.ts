import type { AuthUser } from "@/features/auth/types";
import type { StoredUser } from "@/server/auth/types";

export function toPublicUser(user: StoredUser): AuthUser {
  return {
    id: user.id,
    fullName: user.fullName,
    phoneNumber: user.phoneNumber,
    email: user.email,
    userType: user.userType,
  };
}
