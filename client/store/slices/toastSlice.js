import { createSlice } from "@reduxjs/toolkit";

const MAX_TOASTS = 2;

const toastSlice = createSlice({
  name: "toasts",
  initialState: {
    toasts: [],
  },
  reducers: {
    addToast: (state, action) => {
      const toast = {
        id: Date.now() + Math.random(),
        type: action.payload.type || "info",
        title: action.payload.title || null,
        message: action.payload.message || "",
      };
      state.toasts = [...state.toasts, toast].slice(-MAX_TOASTS);
    },
    removeToast: (state, action) => {
      state.toasts = state.toasts.filter((t) => t.id !== action.payload);
    },
  },
});

export const { addToast, removeToast } = toastSlice.actions;
export const selectToasts = (state) => state.toasts.toasts;
export default toastSlice.reducer;
