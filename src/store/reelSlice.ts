import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { AppDispatch } from "./store";
import { service } from "@/shared/_services/api_services";
import { errorHandler, successHandler } from "@/shared/_helper/responseHelper";

export const STATUS = Object.freeze({
  IDLE: "idle",
  ERROR: "error",
  LOADING: "loading",
} as const);

export type ReelStatus = (typeof STATUS)[keyof typeof STATUS];

export interface ReelItem {
  _id: string;
  thumbnail: string;
  video: string;
  products: any[];
  createdAt?: string;
}

interface ReelState {
  reels: ReelItem[];
  status: ReelStatus;
  submitting: boolean;
}

const initialState: ReelState = {
  reels: [],
  status: STATUS.IDLE,
  submitting: false,
};

const reelSlice = createSlice({
  name: "reel",
  initialState,
  reducers: {
    setStatus: (state, action: PayloadAction<ReelStatus>) => {
      state.status = action.payload;
    },
    setSubmitting: (state, action: PayloadAction<boolean>) => {
      state.submitting = action.payload;
    },
    setReels: (state, action: PayloadAction<ReelItem[]>) => {
      state.reels = action.payload;
    },
  },
});

export const { setStatus, setSubmitting, setReels } = reelSlice.actions;
export default reelSlice.reducer;

export function getReelList() {
  return async function getReelListThunk(dispatch: AppDispatch) {
    dispatch(setStatus(STATUS.LOADING));
    try {
      const res = await service.getReelList();
      dispatch(setReels(res?.data?.data ?? []));
      dispatch(setStatus(STATUS.IDLE));
    } catch (error: any) {
      dispatch(setStatus(STATUS.ERROR));
      errorHandler(error?.response || error);
    }
  };
}

export function createReel(formData: FormData) {
  return async function createReelThunk(dispatch: AppDispatch) {
    dispatch(setSubmitting(true));
    try {
      const res = await service.createReel(formData);
      successHandler(res?.data?.message || "Reel created successfully");
      dispatch(setSubmitting(false));
      dispatch(getReelList());
      return true;
    } catch (error: any) {
      dispatch(setSubmitting(false));
      errorHandler(error?.response || error);
      return false;
    }
  };
}

export function updateReel(id: string, formData: FormData) {
  return async function updateReelThunk(dispatch: AppDispatch) {
    dispatch(setSubmitting(true));
    try {
      const res = await service.updateReel(id, formData);
      successHandler(res?.data?.message || "Reel updated successfully");
      dispatch(setSubmitting(false));
      dispatch(getReelList());
      return true;
    } catch (error: any) {
      dispatch(setSubmitting(false));
      errorHandler(error?.response || error);
      return false;
    }
  };
}

export function deleteReel(id: string) {
  return async function deleteReelThunk(dispatch: AppDispatch) {
    try {
      const res = await service.deleteReel(id);
      successHandler(res?.data?.message || "Reel deleted successfully");
      dispatch(getReelList());
    } catch (error: any) {
      errorHandler(error?.response || error);
    }
  };
}
