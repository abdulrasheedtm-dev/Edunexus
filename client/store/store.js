import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./slices/authSlice";
import institutionReducer from "./slices/institutionSlice";
import usersReducer from "./slices/usersSlice";
export const store = configureStore({
  reducer: {
    auth: authReducer,
    institution: institutionReducer,
    users: usersReducer,
  },
});
