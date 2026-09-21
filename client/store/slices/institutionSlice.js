import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { api } from "../../services/api";
const MOCK_INSTITUTION = {
  institutionId: "inst_001",
  institutionCode: "demo",
  name: "Ashcroft Institute",
  email: "admin@ashcroft.edu",
  phone: "+92 300 1234567",
  status: "active",
  setupCompleted: true,
  createdAt: "2024-08-01T08:00:00.000Z",
  updatedAt: "2025-03-15T10:30:00.000Z",
};
const MOCK_MODE = true;
export const fetchInstitution = createAsyncThunk(
  "institution/fetch",
  async (_, { rejectWithValue }) => {
    try {
      if (MOCK_MODE) {
        return await new Promise((res) =>
          setTimeout(() => res(MOCK_INSTITUTION), 500),
        );
      }
      return await api.get("/institution");
    } catch (err) {
      return rejectWithValue({
        errorType: err.errorType || "default",
        message: err.message,
      });
    }
  },
);
export const updateInstitution = createAsyncThunk(
  "institution/update",
  async (payload, { rejectWithValue }) => {
    try {
      if (MOCK_MODE) {
        return await new Promise((res) =>
          setTimeout(
            () =>
              res({
                ...MOCK_INSTITUTION,
                ...payload,
                updatedAt: new Date().toISOString(),
              }),
            500,
          ),
        );
      }
      return await api.patch("/institution", payload);
    } catch (err) {
      return rejectWithValue({
        errorType: err.errorType || "default",
        message: err.message,
      });
    }
  },
);
export const changeInstitutionStatus = createAsyncThunk(
  "institution/changeStatus",
  async ({ status }, { rejectWithValue }) => {
    try {
      if (MOCK_MODE) {
        return await new Promise((res) =>
          setTimeout(
            () =>
              res({
                ...MOCK_INSTITUTION,
                status,
                updatedAt: new Date().toISOString(),
              }),
            500,
          ),
        );
      }
      return await api.patch("/institution/status", { status });
    } catch (err) {
      return rejectWithValue({
        errorType: err.errorType || "default",
        message: err.message,
      });
    }
  },
);
const institutionSlice = createSlice({
  name: "institution",
  initialState: {
    data: null,
    status: "idle",
    error: null,
  },
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    const pending = (state) => {
      state.status = "loading";
      state.error = null;
    };
    const rejected = (state, action) => {
      state.status = "failed";
      state.error = action.payload?.errorType || "default";
    };
    builder
      .addCase(fetchInstitution.pending, pending)
      .addCase(fetchInstitution.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.data = action.payload;
      })
      .addCase(fetchInstitution.rejected, rejected)

      .addCase(updateInstitution.pending, pending)
      .addCase(updateInstitution.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.data = action.payload;
      })
      .addCase(updateInstitution.rejected, rejected)

      .addCase(changeInstitutionStatus.pending, pending)
      .addCase(changeInstitutionStatus.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.data = action.payload;
      })
      .addCase(changeInstitutionStatus.rejected, rejected);
  },
});
export const { clearError } = institutionSlice.actions;
export const selectInstitutionData = (state) => state.institution.data;
export const selectInstitutionStatus = (state) => state.institution.status;
export const selectInstitutionError = (state) => state.institution.error;
export default institutionSlice.reducer;
