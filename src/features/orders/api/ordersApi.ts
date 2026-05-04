import { createApi } from "@reduxjs/toolkit/query/react";
import { axiosBaseQuery } from "@/shared/api-client/axiosBaseQuery";

type Order = {
  id: string;
  title: string;
  status: "new" | "accepted" | "delivered";
};

export const ordersApi = createApi({
  reducerPath: "ordersApi",
  baseQuery: axiosBaseQuery(),
  tagTypes: ["Orders"],
  endpoints: (builder) => ({
    getOrders: builder.query<Order[], void>({
      query: () => ({ url: "/orders", method: "get" }),
      providesTags: ["Orders"],
    }),
    createOrder: builder.mutation<{ message: string }, { title: string }>({
      query: (body) => ({
        url: "/orders",
        method: "post",
        data: body,
      }),
      invalidatesTags: ["Orders"],
    }),
  }),
});

export const { useGetOrdersQuery, useCreateOrderMutation } = ordersApi;
