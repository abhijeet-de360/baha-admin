import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./authSlice";
import colorReducer from "./colorSlice";
import faqReducer from "./faqSlice";
import sizeReducer from "./sizeSlice";
import settingsReducer from "./settingsSlice";
import couponReducer from "./couponSlice";
import orderReducer from "./orderSlice";
import customerReducer from "./customerSlice";
import categoryReducer from "./categorySlice";
import subCategoryReducer from "./subCategorySlice";
import sizeChartReducer from "./sizeChartSlice";
import productReducer from "./productSlice";
import bannerReducer from "./bannerSlice";
import testimonialReducer from "./testimonialSlice";
import loaderReducer from "./loader";
import blogReducer from "./blogSlice";
import newsletterReducer from "./newsletterSlice";
import contactUsReducer from "./contactUsSlice";
import homePageBuilderReducer from "./homePageBuilderSlice";
import reelReducer from "./reelSlice";
import abandonedCartReducer from "./abandonedCartSlice";

export const store = configureStore({
  reducer: {
    loader: loaderReducer,
    auth: authReducer,
    color: colorReducer,
    faq: faqReducer,
    size: sizeReducer,
    settings: settingsReducer,
    coupon: couponReducer,
    order: orderReducer,
    customer: customerReducer,
    category: categoryReducer,
    subCategory: subCategoryReducer,
    sizeChart: sizeChartReducer,
    product: productReducer,
    banner: bannerReducer,
    testimonial: testimonialReducer,
    blog: blogReducer,
    newsletter: newsletterReducer,
    contactUs: contactUsReducer,
    homePageBuilder: homePageBuilderReducer,
    reel: reelReducer,
    abandonedCart: abandonedCartReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
