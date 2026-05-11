import { createApi } from "@reduxjs/toolkit/query/react";
import { clearUser, setUser } from "@/features/auth/store/authSlice";
import type { AuthUser, UserType } from "@/features/auth/types";
import { axiosBaseQuery } from "@/shared/api-client/axiosBaseQuery";

type LoginPayload = {
  phoneNumber?: string;
  email?: string;
  password: string;
};

type RegisterPayload = {
  fullName: string;
  phoneNumber: string;
  email?: string | null;
  password: string;
  userType: UserType;
};

type AuthSuccessResponse = {
  message: string;
  user: AuthUser;
};

type MeResponse = {
  user: AuthUser;
};

export const authApi = createApi({
  reducerPath: "authApi",
  baseQuery: axiosBaseQuery(),
  tagTypes: ["Session"],
  endpoints: (builder) => ({
    login: builder.mutation<AuthSuccessResponse, LoginPayload>({
      query: (body) => ({
        url: "/auth/login",
        method: "post",
        data: body,
      }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(setUser(data.user));
        } catch {
          // Errors surface via mutation hook result.
        }
      },
    }),
    register: builder.mutation<AuthSuccessResponse, RegisterPayload>({
      query: (body) => ({
        url: "/auth/register",
        method: "post",
        data: body,
      }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(setUser(data.user));
        } catch {
          // Errors surface via mutation hook result.
        }
      },
    }),
    logout: builder.mutation<{ message: string }, void>({
      query: () => ({
        url: "/auth/logout",
        method: "post",
      }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
        } finally {
          dispatch(clearUser());
        }
      },
    }),
    me: builder.query<MeResponse, void>({
      query: () => ({
        url: "/auth/me",
        method: "get",
      }),
      providesTags: ["Session"],
    }),
  }),
});

export const {
  useLoginMutation,
  useRegisterMutation,
  useLogoutMutation,
  useLazyMeQuery,
} = authApi;
