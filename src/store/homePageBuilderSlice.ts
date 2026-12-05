import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { AppDispatch } from "./store";
import { service } from "@/shared/_services/api_services";
import { errorHandler, successHandler } from "@/shared/_helper/responseHelper";

export const STATUS = Object.freeze({
  IDLE: "idle",
  ERROR: "error",
  LOADING: "loading",
} as const);

export type HomePageBuilderStatus = (typeof STATUS)[keyof typeof STATUS];

export interface HomePageBuilderData {
  _id?: string;
  section1: {
    titleLine1: string;
    titleLine2: string;
    products: any[];
  };
  section2: {
    titleLine1: string;
    titleLine2: string;
    categories: any[];
    subCategories: any[];
  };
  section3: {
    titleLine1: string;
    titleLine2: string;
    categories: any[];
    subCategories: any[];
  };
}

interface HomePageBuilderState {
  data: HomePageBuilderData | null;
  status: HomePageBuilderStatus;
  saving: boolean;
}

const initialState: HomePageBuilderState = {
  data: null,
  status: STATUS.IDLE,
  saving: false,
};

const homePageBuilderSlice = createSlice({
  name: "homePageBuilder",
  initialState,
  reducers: {
    setStatus: (state, action: PayloadAction<HomePageBuilderStatus>) => {
      state.status = action.payload;
    },
    setSaving: (state, action: PayloadAction<boolean>) => {
      state.saving = action.payload;
    },
    setHomePageBuilder: (
      state,
      action: PayloadAction<HomePageBuilderData | null>
    ) => {
      state.data = action.payload;
    },
  },
});

export const { setStatus, setSaving, setHomePageBuilder } =
  homePageBuilderSlice.actions;
export default homePageBuilderSlice.reducer;

export function getHomePageBuilder() {
  return async function getHomePageBuilderThunk(dispatch: AppDispatch) {
    dispatch(setStatus(STATUS.LOADING));
    try {
      const res = await service.getHomePageBuilder();
      dispatch(setHomePageBuilder(res?.data?.data ?? null));
      dispatch(setStatus(STATUS.IDLE));
    } catch (error: any) {
      dispatch(setStatus(STATUS.ERROR));
      errorHandler(error?.response || error);
    }
  };
}

export function updateHomePageBuilder(payload: any) {
  return async function updateHomePageBuilderThunk(dispatch: AppDispatch) {
    dispatch(setSaving(true));
    try {
      const res = await service.updateHomePageBuilder(payload);
      dispatch(setHomePageBuilder(res?.data?.data ?? null));
      successHandler(
        res?.data?.message || "Home page builder updated successfully"
      );
      dispatch(setSaving(false));
      return true;
    } catch (error: any) {
      dispatch(setSaving(false));
      errorHandler(error?.response || error);
      return false;
    }
  };
}
