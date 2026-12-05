import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { AppDispatch } from "./store";
import { service } from "@/shared/_services/api_services";
import { errorHandler } from "@/shared/_helper/responseHelper";

export const STATUS = Object.freeze({
  IDLE: "idle",
  ERROR: "error",
  LOADING: "loading",
} as const);

export type ContactUsStatus = (typeof STATUS)[keyof typeof STATUS];

export interface ContactUsItem {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  orderId?: string;
  subject: string;
  message: string;
  createdAt: string;
}

interface ContactUsState {
  contacts: ContactUsItem[];
  total: number;
  status: ContactUsStatus;
}

const initialState: ContactUsState = {
  contacts: [],
  total: 0,
  status: STATUS.IDLE,
};

const contactUsSlice = createSlice({
  name: "contactUs",
  initialState,
  reducers: {
    setStatus: (state, action: PayloadAction<ContactUsStatus>) => {
      state.status = action.payload;
    },
    setContacts: (
      state,
      action: PayloadAction<{ data: ContactUsItem[]; total: number }>
    ) => {
      state.contacts = action.payload.data;
      state.total = action.payload.total;
    },
  },
});

export const { setStatus, setContacts } = contactUsSlice.actions;
export default contactUsSlice.reducer;

export function getContactUsList() {
  return async function getContactUsListThunk(dispatch: AppDispatch) {
    dispatch(setStatus(STATUS.LOADING));
    try {
      const res = await service.getContactUsList();
      const data = res?.data?.data ?? [];
      const total = res?.data?.total ?? data.length;
      dispatch(setContacts({ data, total }));
      dispatch(setStatus(STATUS.IDLE));
    } catch (error: any) {
      dispatch(setStatus(STATUS.ERROR));
      errorHandler(error?.response || error);
    }
  };
}
