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

interface AbandonedCartState {
  abandonedCarts: any[];
  status: string;
}

const initialState: AbandonedCartState = {
  abandonedCarts: [],
  status: STATUS.IDLE,
};

const abandonedCartSlice = createSlice({
  name: "abandonedCart",
  initialState,
  reducers: {
    setStatus: (state, action: PayloadAction<string>) => {
      state.status = action.payload;
    },
    setAbandonedCarts: (state, action: PayloadAction<any[]>) => {
      state.abandonedCarts = action.payload;
    },
  },
});

export const { setStatus, setAbandonedCarts } = abandonedCartSlice.actions;
export default abandonedCartSlice.reducer;

export function getAbandonedCarts() {
  return async function getAbandonedCartsThunk(dispatch: AppDispatch) {
    dispatch(setLoading(true));
    dispatch(setStatus(STATUS.LOADING));
    try {
      const res = await service.getAbandonedCarts();
      const list = res?.data?.data ?? [];
      dispatch(setAbandonedCarts(Array.isArray(list) ? list : []));
      dispatch(setStatus(STATUS.IDLE));
      dispatch(setLoading(false));
    } catch (error: any) {
      dispatch(setStatus(STATUS.ERROR));
      dispatch(setLoading(false));
      errorHandler(error?.response);
    }
  };
}
