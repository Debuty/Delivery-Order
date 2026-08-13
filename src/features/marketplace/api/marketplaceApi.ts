import { createApi } from "@reduxjs/toolkit/query/react";
import { axiosBaseQuery } from "@/shared/api-client/axiosBaseQuery";
import type {
  Assignment,
  DriverBidDetail,
  DriverOrder,
  Offer,
  Order,
  OrderStats,
  OrderStatus,
  Paginated,
} from "@/features/marketplace/types";
import type { CreateOrderFormValues } from "@/features/marketplace/schemas";

type ListParams = {
  page?: number;
  pageSize?: number;
  status?: OrderStatus;
  orderId?: number;
};

export const marketplaceApi = createApi({
  reducerPath: "marketplaceApi",
  baseQuery: axiosBaseQuery(),
  tagTypes: [
    "MerchantStats",
    "MerchantOrders",
    "MerchantBids",
    "DriverOrders",
    "DriverBids",
  ],
  endpoints: (builder) => ({
    merchantStats: builder.query<{ data: OrderStats }, void>({
      query: () => ({ url: "/merchant/orders/stats", method: "get" }),
      providesTags: ["MerchantStats"],
    }),

    merchantOrders: builder.query<Paginated<Order>, ListParams | void>({
      query: (params) => ({
        url: "/merchant/orders",
        method: "get",
        params: params ?? {},
      }),
      providesTags: ["MerchantOrders"],
    }),

    createMerchantOrder: builder.mutation<{ data: Order }, CreateOrderFormValues>({
      query: (body) => ({
        url: "/merchant/orders",
        method: "post",
        data: body,
      }),
      invalidatesTags: ["MerchantStats", "MerchantOrders", "DriverOrders"],
    }),

    merchantBids: builder.query<Paginated<Offer>, ListParams | void>({
      query: (params) => ({
        url: "/merchant/bids",
        method: "get",
        params: params ?? {},
      }),
      providesTags: ["MerchantBids"],
    }),

    acceptBid: builder.mutation<
      { data: { order: Order; assignment: Assignment; offer: Offer } },
      { orderId: number; offerId: number }
    >({
      query: ({ orderId, offerId }) => ({
        url: `/merchant/orders/${orderId}/bids/${offerId}/accept`,
        method: "post",
      }),
      invalidatesTags: [
        "MerchantStats",
        "MerchantOrders",
        "MerchantBids",
        "DriverOrders",
        "DriverBids",
      ],
    }),

    driverOrders: builder.query<Paginated<DriverOrder>, ListParams | void>({
      query: (params) => ({
        url: "/driver/orders",
        method: "get",
        params: params ?? {},
      }),
      providesTags: ["DriverOrders"],
    }),

    placeBid: builder.mutation<
      { data: Offer },
      { orderId: number; proposedPrice: number; deliveryNotes?: string }
    >({
      query: ({ orderId, proposedPrice, deliveryNotes }) => ({
        url: `/driver/orders/${orderId}/bids`,
        method: "post",
        data: {
          proposedPrice,
          ...(deliveryNotes ? { deliveryNotes } : {}),
        },
      }),
      invalidatesTags: ["DriverOrders", "DriverBids", "MerchantBids"],
    }),

    driverBids: builder.query<Paginated<Offer>, ListParams | void>({
      query: (params) => ({
        url: "/driver/bids",
        method: "get",
        params: params ?? {},
      }),
      providesTags: ["DriverBids"],
    }),

    driverBidDetail: builder.query<{ data: DriverBidDetail }, number>({
      query: (offerId) => ({
        url: `/driver/bids/${offerId}`,
        method: "get",
      }),
      providesTags: (_result, _err, offerId) => [
        { type: "DriverBids", id: offerId },
      ],
    }),
    
    updateAssignmentStatus: builder.mutation<
      { data: { assignment: Assignment; orderId: number } },
      { assignmentId: number; status: "picked_up" | "in_transit" | "delivered" }
    >({
      query: ({ assignmentId, status }) => ({
        url: `/driver/assignments/${assignmentId}/status`,
        method: "patch",
        data: { status },
      }),
      invalidatesTags: [
        "DriverBids",
        "DriverOrders",
        "MerchantStats",
        "MerchantOrders",
      ],
    }),
  }),
});

export const {
  useMerchantStatsQuery,
  useMerchantOrdersQuery,
  useCreateMerchantOrderMutation,
  useMerchantBidsQuery,
  useAcceptBidMutation,
  useDriverOrdersQuery,
  usePlaceBidMutation,
  useDriverBidsQuery,
  useDriverBidDetailQuery,
  useUpdateAssignmentStatusMutation,
} = marketplaceApi;
