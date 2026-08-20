import { createApi } from "@reduxjs/toolkit/query/react";
import { axiosBaseQuery } from "@/shared/api-client/axiosBaseQuery";
import type {
  Assignment,
  DriverBidDetail,
  DriverOrder,
  Offer,
  OfferStatus,
  Order,
  MerchantOrderDetail,
  OrderStats,
  OrderStatus,
  Paginated,
} from "@/features/marketplace/types";
import type { CreateOrderFormValues } from "@/features/marketplace/schemas";

type ListParams = {
  page?: number;
  pageSize?: number;
  status?: OrderStatus | OfferStatus;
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

    merchantOrderDetail: builder.query<
      { data: MerchantOrderDetail },
      number
    >({
      query: (orderId) => ({
        url: `/merchant/orders/${orderId}`,
        method: "get",
      }),
      providesTags: (_result, _err, orderId) => [
        { type: "MerchantOrders", id: orderId },
      ],
    }),

    createMerchantOrder: builder.mutation<{ data: Order }, CreateOrderFormValues>({
      query: (body) => ({
        url: "/merchant/orders",
        method: "post",
        data: body,
      }),
      invalidatesTags: [
        "MerchantStats",
        "MerchantOrders",
        "MerchantBids",
        "DriverOrders",
        "DriverBids",
      ],
    }),

    earlyCancelOrder: builder.mutation<{ data: Order }, { orderId: number }>({
      query: ({ orderId }) => ({
        url: `/merchant/orders/${orderId}/cancel`,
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

    counterBid: builder.mutation<
      { data: Offer },
      { orderId: number; offerId: number; merchantCounterPrice: number }
    >({
      query: ({ orderId, offerId, merchantCounterPrice }) => ({
        url: `/merchant/orders/${orderId}/bids/${offerId}/counter`,
        method: "post",
        data: { merchantCounterPrice },
      }),
      invalidatesTags: ["MerchantBids", "DriverBids"],
    }),

    blockBid: builder.mutation<
      { data: Offer },
      { orderId: number; offerId: number }
    >({
      query: ({ orderId, offerId }) => ({
        url: `/merchant/orders/${orderId}/bids/${offerId}/block`,
        method: "post",
      }),
      invalidatesTags: ["MerchantBids", "DriverBids", "DriverOrders"],
    }),

    cancelAssignmentAsMerchant: builder.mutation<
      { data: { assignment: Assignment; orderId: number } },
      { assignmentId: number }
    >({
      query: ({ assignmentId }) => ({
        url: `/merchant/assignments/${assignmentId}/cancel`,
        method: "post",
      }),
      invalidatesTags: [
        "MerchantStats",
        "MerchantOrders",
        "MerchantBids",
        "DriverBids",
        "DriverOrders",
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

    withdrawBid: builder.mutation<{ data: Offer }, { offerId: number }>({
      query: ({ offerId }) => ({
        url: `/driver/bids/${offerId}/withdraw`,
        method: "post",
      }),
      invalidatesTags: ["DriverBids", "DriverOrders", "MerchantBids"],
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

    cancelAssignmentAsDriver: builder.mutation<
      { data: { assignment: Assignment; orderId: number } },
      { assignmentId: number }
    >({
      query: ({ assignmentId }) => ({
        url: `/driver/assignments/${assignmentId}/cancel`,
        method: "post",
      }),
      invalidatesTags: [
        "DriverBids",
        "DriverOrders",
        "MerchantStats",
        "MerchantOrders",
        "MerchantBids",
      ],
    }),
  }),
});

export const {
  useMerchantStatsQuery,
  useMerchantOrdersQuery,
  useMerchantOrderDetailQuery,
  useCreateMerchantOrderMutation,
  useEarlyCancelOrderMutation,
  useMerchantBidsQuery,
  useAcceptBidMutation,
  useCounterBidMutation,
  useBlockBidMutation,
  useCancelAssignmentAsMerchantMutation,
  useDriverOrdersQuery,
  usePlaceBidMutation,
  useDriverBidsQuery,
  useDriverBidDetailQuery,
  useWithdrawBidMutation,
  useUpdateAssignmentStatusMutation,
  useCancelAssignmentAsDriverMutation,
} = marketplaceApi;
