import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { AppDispatch } from "./store";
import { service } from "@/shared/_services/api_services";
import { errorHandler } from "@/shared/_helper/responseHelper";

export const STATUS = Object.freeze({
  IDLE: "idle",
  ERROR: "error",
  LOADING: "loading",
} as const);

export type NewsletterStatus = (typeof STATUS)[keyof typeof STATUS];

export interface NewsletterItem {
  _id: string;
  email: string;
  createdAt: string;
}

interface NewsletterState {
  newsletters: NewsletterItem[];
  total: number;
  status: NewsletterStatus;
}

const initialState: NewsletterState = {
  newsletters: [],
  total: 0,
  status: STATUS.IDLE,
};

const newsletterSlice = createSlice({
  name: "newsletter",
  initialState,
  reducers: {
    setStatus: (state, action: PayloadAction<NewsletterStatus>) => {
      state.status = action.payload;
    },
    setNewsletters: (
      state,
      action: PayloadAction<{ data: NewsletterItem[]; total: number }>
    ) => {
      state.newsletters = action.payload.data;
      state.total = action.payload.total;
    },
  },
});

export const { setStatus, setNewsletters } = newsletterSlice.actions;
export default newsletterSlice.reducer;

export function getNewsletterList() {
  return async function getNewsletterListThunk(dispatch: AppDispatch) {
    dispatch(setStatus(STATUS.LOADING));
    try {
      const res = await service.getNewsletterList();
      const data = res?.data?.data ?? [];
      const total = res?.data?.total ?? data.length;
      dispatch(setNewsletters({ data, total }));
      dispatch(setStatus(STATUS.IDLE));
    } catch (error: any) {
      dispatch(setStatus(STATUS.ERROR));
      errorHandler(error?.response || error);
    }
  };
}
