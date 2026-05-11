export type UserType = "merchant" | "driver" | "both";

export type AuthUser = {
  id: string;
  fullName: string;
  phoneNumber: string;
  email: string | null;
  userType: UserType;
};
