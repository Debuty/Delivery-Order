import { createApi } from "@reduxjs/toolkit/query/react";
import { setToken } from "@/features/auth/store/authSlice";
import { axiosBaseQuery } from "@/shared/api-client/axiosBaseQuery";

type AuthPayload = {
  email: string;
  password: string;
};

type AuthResponse = {
  message: string;
  token?: string;
};

export const authApi = createApi({
  reducerPath: "authApi",
  baseQuery: axiosBaseQuery(),
  endpoints: (builder) => ({
    login: builder.mutation<AuthResponse, AuthPayload>({
      query: (body) => ({
        url: "/auth/login",
        method: "post",
        data: body,
      }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          if (data.token) {
            dispatch(setToken(data.token));
          }
        } catch {
          // Ignore failed login response here; UI handles error state.
        }
      },
    }),
    register: builder.mutation<AuthResponse, AuthPayload>({
      query: (body) => ({
        url: "/auth/register",
        method: "post",
        data: body,
      }),
    }),
  }),
});

export const { useLoginMutation, useRegisterMutation } = authApi;
