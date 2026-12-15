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

interface CustomerState {
  customers: any[];
  total: number;
  selectedCustomerDetails: {
    user: any;
    addresses: any[];
    kids: any[];
    orders: any[];
  } | null;
  status: string;
}

const initialState: CustomerState = {
  customers: [],
  total: 0,
  selectedCustomerDetails: null,
  status: STATUS.IDLE,
};

const customerSlice = createSlice({
  name: "customer",
  initialState,
  reducers: {
    setStatus: (state, action: PayloadAction<string>) => {
      state.status = action.payload;
    },
    setCustomers: (state, action: PayloadAction<any[]>) => {
      state.customers = action.payload;
    },
    appendCustomers: (state, action: PayloadAction<any[]>) => {
      state.customers = [...state.customers, ...action.payload];
    },
    setTotal: (state, action: PayloadAction<number>) => {
      state.total = action.payload;
    },
    setSelectedCustomerDetails: (state, action: PayloadAction<any>) => {
      state.selectedCustomerDetails = action.payload;
    },
  },
});

export const {
  setStatus,
  setCustomers,
  appendCustomers,
  setTotal,
  setSelectedCustomerDetails,
} = customerSlice.actions;
export default customerSlice.reducer;

export function getAllCustomers(params?: {
  keyword?: string;
  sort?: string;
  limit?: number;
  offset?: number;
}) {
  return async function getAllCustomersThunk(dispatch: AppDispatch) {
    dispatch(setLoading(true));
    dispatch(setStatus(STATUS.LOADING));
    try {
      const res = await service.getAllCustomers(params);
      const list = Array.isArray(res?.data?.data) ? res.data.data : [];
      const total = Number(res?.data?.total ?? list.length);
      if ((params?.offset ?? 0) > 0) {
        dispatch(appendCustomers(list));
      } else {
        dispatch(setCustomers(list));
      }
      dispatch(setTotal(total));
      dispatch(setStatus(STATUS.IDLE));
      dispatch(setLoading(false));
    } catch (error: any) {
      dispatch(setStatus(STATUS.ERROR));
      dispatch(setLoading(false));
      errorHandler(error?.response);
    }
  };
}

export function getCustomerById(id: string) {
  return async function getCustomerByIdThunk(dispatch: AppDispatch) {
    dispatch(setLoading(true));
    dispatch(setStatus(STATUS.LOADING));
    dispatch(setSelectedCustomerDetails(null));
    try {
      const res = await service.getCustomerById(id);
      dispatch(setSelectedCustomerDetails(res?.data?.data ?? null));
      dispatch(setStatus(STATUS.IDLE));
      dispatch(setLoading(false));
    } catch (error: any) {
      dispatch(setStatus(STATUS.ERROR));
      dispatch(setLoading(false));
      errorHandler(error?.response);
    }
  };
}

