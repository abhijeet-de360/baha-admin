import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { AppDispatch } from "./store";
import { service } from "@/shared/_services/api_services";
import { errorHandler } from "@/shared/_helper/responseHelper";
import { setLoading } from "./loader";

const STATUS = Object.freeze({
  IDLE: "idle",
  ERROR: "error",
  LOADING: "loading",
});

interface OrderMetrics {
  totalRevenue: number;
  totalOrders: number;
  activeOrders: number;
  deliveredOrders: number;
}

interface OrderState {
  orders: any[];
  metrics: OrderMetrics;
  selectedOrder: any | null;
  status: string;
}

const initialState: OrderState = {
  orders: [],
  metrics: {
    totalRevenue: 0,
    totalOrders: 0,
    activeOrders: 0,
    deliveredOrders: 0,
  },
  selectedOrder: null,
  status: STATUS.IDLE,
};

const orderSlice = createSlice({
  name: "order",
  initialState,
  reducers: {
    setStatus: (state, action: PayloadAction<string>) => {
      state.status = action.payload;
    },
    setOrders: (state, action: PayloadAction<any[]>) => {
      state.orders = action.payload;
    },
    setMetrics: (state, action: PayloadAction<OrderMetrics>) => {
      state.metrics = action.payload;
    },
    setSelectedOrder: (state, action: PayloadAction<any | null>) => {
      state.selectedOrder = action.payload;
    },
    replaceOrder: (state, action: PayloadAction<any>) => {
      const updated = action.payload;
      const idx = state.orders.findIndex((o) => o._id === updated._id);
      if (idx !== -1) {
        state.orders[idx] = updated;
      }
    },
  },
});

export const { setStatus, setOrders, setMetrics, setSelectedOrder, replaceOrder } =
  orderSlice.actions;
export default orderSlice.reducer;

export function getAllOrders(limit = 20, offset = 0) {
  return async function getAllOrdersThunk(dispatch: AppDispatch) {
    dispatch(setLoading(true));
    dispatch(setStatus(STATUS.LOADING));
    try {
      const res = await service.getAllOrders(limit, offset);
      const list = res?.data?.data ?? [];
      const metrics = res?.data?.metrics;
      dispatch(setOrders(Array.isArray(list) ? list : []));
      if (metrics) {
        dispatch(setMetrics(metrics));
      }
      dispatch(setStatus(STATUS.IDLE));
      dispatch(setLoading(false));
    } catch (error: any) {
      dispatch(setStatus(STATUS.ERROR));
      dispatch(setLoading(false));
      errorHandler(error?.response);
    }
  };
}

export function getOrderById(id: string) {
  return async function getOrderByIdThunk(dispatch: AppDispatch) {
    dispatch(setLoading(true));
    dispatch(setStatus(STATUS.LOADING));
    dispatch(setSelectedOrder(null));
    try {
      const res = await service.getOrderById(id);
      const order = res?.data?.data ?? null;
      dispatch(setSelectedOrder(order));
      dispatch(setStatus(STATUS.IDLE));
      dispatch(setLoading(false));
    } catch (error: any) {
      dispatch(setSelectedOrder(null));
      dispatch(setStatus(STATUS.ERROR));
      dispatch(setLoading(false));
      errorHandler(error?.response);
    }
  };
}

export function updateOrderStatus(id: string, orderStatus: string) {
  return async function updateOrderStatusThunk(dispatch: AppDispatch) {
    dispatch(setLoading(true));
    try {
      const res = await service.updateOrderStatus(id, orderStatus);
      const updated = res?.data?.data;
      if (updated?._id) {
        dispatch(replaceOrder(updated));
      }
      dispatch(setLoading(false));
      return true;
    } catch (error: any) {
      dispatch(setLoading(false));
      errorHandler(error?.response);
      return false;
    }
  };
}

export function downloadOrderInvoice(orderNumber: string) {
  return async function downloadOrderInvoiceThunk(dispatch: AppDispatch) {
    dispatch(setLoading(true));
    try {
      const res = await service.getOrderInvoice(orderNumber);
      if (res?.data && typeof document !== "undefined") {
        const blob = new Blob([res.data], { type: "application/pdf" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `invoice-${orderNumber}.pdf`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);
      }
      dispatch(setLoading(false));
      return true;
    } catch (error: any) {
      dispatch(setLoading(false));
      errorHandler(error?.response);
      return false;
    }
  };
}

