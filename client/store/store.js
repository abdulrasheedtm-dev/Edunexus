import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./slices/authSlice";
import institutionReducer from "./slices/institutionSlice";
export const store = configureStore({
  reducer: {
    auth: authReducer,
    institution: institutionReducer,
  },
});
