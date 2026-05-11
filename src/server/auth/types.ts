import type { UserType } from "@/features/auth/types";

export type StoredUser = {
  id: string;
  fullName: string;
  phoneNumber: string;
  email: string | null;
  passwordHash: string;
  userType: UserType;
  createdAt: string;
};

export type AccessTokenPayload = {
  sub: string;
  phoneNumber: string;
  email: string | null;
  userType: UserType;
};
