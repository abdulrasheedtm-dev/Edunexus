import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { api } from "../../services/api";
const MOCK_ACADEMIC_YEARS = [
  {
    academicYearId: "ay_001",
    institutionId: "inst_001",
    label: "2023–24",
    startDate: "2023-08-01",
    endDate: "2024-06-30",
    status: "inactive",
    createdAt: "2023-07-01T08:00:00.000Z",
  },
  {
    academicYearId: "ay_002",
    institutionId: "inst_001",
    label: "2024–25",
    startDate: "2024-08-01",
    endDate: "2025-06-30",
    status: "inactive",
    createdAt: "2024-07-01T08:00:00.000Z",
  },
  {
    academicYearId: "ay_003",
    institutionId: "inst_001",
    label: "2025–26",
    startDate: "2025-08-01",
    endDate: "2026-06-30",
    status: "active",
    createdAt: "2025-07-01T08:00:00.000Z",
  },
  {
    academicYearId: "ay_004",
    institutionId: "inst_001",
    label: "2026–27",
    startDate: "2026-08-01",
    endDate: "2027-06-30",
    status: "inactive",
    createdAt: "2026-07-01T08:00:00.000Z",
  },
];
const MOCK_MODE = true;
let mockYears = [...MOCK_ACADEMIC_YEARS];
export const fetchAcademicYears = createAsyncThunk(
  "academicYears/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      if (MOCK_MODE)
        return await new Promise((res) =>
          setTimeout(() => res([...mockYears]), 500),
        );
      return await api.get("/academic-years");
    } catch (err) {
      return rejectWithValue({
        errorType: err.errorType || "default",
        message: err.message,
      });
    }
  },
);
export const createAcademicYear = createAsyncThunk(
  "academicYears/create",
  async (payload, { rejectWithValue }) => {
    try {
      if (MOCK_MODE) {
        const year = {
          academicYearId: `ay_${Date.now()}`,
          institutionId: "inst_001",
          label: payload.label,
          startDate: payload.startDate,
          endDate: payload.endDate,
          status: "inactive",
          createdAt: new Date().toISOString(),
        };
        mockYears = [...mockYears, year];
        return await new Promise((res) => setTimeout(() => res(year), 500));
      }
      return await api.post("/academic-years", payload);
    } catch (err) {
      return rejectWithValue({
        errorType: err.errorType || "default",
        message: err.message,
      });
    }
  },
);
export const updateAcademicYear = createAsyncThunk(
  "academicYears/update",
  async ({ academicYearId, ...payload }, { rejectWithValue }) => {
    try {
      if (MOCK_MODE) {
        mockYears = mockYears.map((y) =>
          y.academicYearId === academicYearId ? { ...y, ...payload } : y,
        );
        return await new Promise((res) =>
          setTimeout(
            () =>
              res(mockYears.find((y) => y.academicYearId === academicYearId)),
            500,
          ),
        );
      }
      return await api.patch(`/academic-years/${academicYearId}`, payload);
    } catch (err) {
      return rejectWithValue({
        errorType: err.errorType || "default",
        message: err.message,
      });
    }
  },
);
export const changeAcademicYearStatus = createAsyncThunk(
  "academicYears/changeStatus",
  async ({ academicYearId, status }, { rejectWithValue }) => {
    try {
      if (MOCK_MODE) {
        if (status === "active") {
          const hasActive = mockYears.some(
            (y) => y.status === "active" && y.academicYearId !== academicYearId,
          );
          if (hasActive) {
            return rejectWithValue({
              errorType: "Conflict",
              message:
                "Another academic year is already active. Deactivate it first.",
            });
          }
        }
        mockYears = mockYears.map((y) =>
          y.academicYearId === academicYearId ? { ...y, status } : y,
        );
        return await new Promise((res) =>
          setTimeout(
            () =>
              res(mockYears.find((y) => y.academicYearId === academicYearId)),
            500,
          ),
        );
      }
      return await api.patch(`/academic-years/${academicYearId}/status`, {
        status,
      });
    } catch (err) {
      return rejectWithValue({
        errorType: err.errorType || "default",
        message: err.message,
      });
    }
  },
);
const academicYearsSlice = createSlice({
  name: "academicYears",
  initialState: {
    list: [],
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
    const updateOne = (state, action) => {
      state.status = "succeeded";
      state.list = state.list.map((y) =>
        y.academicYearId === action.payload.academicYearId ? action.payload : y,
      );
    };
    builder
      .addCase(fetchAcademicYears.pending, pending)
      .addCase(fetchAcademicYears.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.list = action.payload;
      })
      .addCase(fetchAcademicYears.rejected, rejected)
      .addCase(createAcademicYear.pending, pending)
      .addCase(createAcademicYear.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.list = [...state.list, action.payload];
      })
      .addCase(createAcademicYear.rejected, rejected)
      .addCase(updateAcademicYear.pending, pending)
      .addCase(updateAcademicYear.fulfilled, updateOne)
      .addCase(updateAcademicYear.rejected, rejected)
      .addCase(changeAcademicYearStatus.pending, pending)
      .addCase(changeAcademicYearStatus.fulfilled, updateOne)
      .addCase(changeAcademicYearStatus.rejected, (state, action) => {
        state.status = "succeeded";
        state.error = action.payload?.errorType || "default";
      });
  },
});
export const { clearError } = academicYearsSlice.actions;
export const selectAcademicYearsList = (state) => state.academicYears.list;
export const selectActiveAcademicYear = (state) =>
  state.academicYears.list.find((y) => y.status === "active") || null;
export const selectAcademicYearsStatus = (state) => state.academicYears.status;
export const selectAcademicYearsError = (state) => state.academicYears.error;
export default academicYearsSlice.reducer;
