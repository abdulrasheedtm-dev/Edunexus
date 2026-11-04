import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { api } from "../../services/api";
import { toRejection } from "../../services/errorType";

const toDay = (v) => (typeof v === "string" ? v.slice(0, 10) : v);

async function loadYears() {
  const res = await api.get("/academicYear");
  const rows = Array.isArray(res) ? res : (res?.data ?? []);
  return rows.map((y) => ({
    label: y.label,
    startDate: toDay(y.startDate),
    endDate: toDay(y.endDate),
    status: y.status,
  }));
}

async function loadYearsSafe() {
  try {
    return await loadYears();
  } catch {
    return null;
  }
}

export const fetchAcademicYears = createAsyncThunk(
  "academicYears/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      return await loadYears();
    } catch (err) {
      return rejectWithValue(toRejection(err));
    }
  },
);
export const createAcademicYear = createAsyncThunk(
  "academicYears/create",
  async ({ label, startDate, endDate }, { rejectWithValue }) => {
    try {
      await api.post("/academicYear", { label, startDate, endDate });
      return await loadYearsSafe();
    } catch (err) {
      return rejectWithValue(toRejection(err));
    }
  },
);

export const updateAcademicYear = createAsyncThunk(
  "academicYears/update",
  async ({ oldLabel, newLabel, startDate, endDate }, { rejectWithValue }) => {
    try {
      await api.patch("/academicYear", {
        oldLabel,
        newLabel,
        startDate,
        endDate,
      });
      return await loadYearsSafe();
    } catch (err) {
      return rejectWithValue(toRejection(err));
    }
  },
);

export const changeAcademicYearStatus = createAsyncThunk(
  "academicYears/changeStatus",
  async ({ oldLabel, status }, { rejectWithValue }) => {
    try {
      await api.patch("/academicYear/status", { oldLabel, status });
      return await loadYearsSafe();
    } catch (err) {
      return rejectWithValue(toRejection(err));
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
    const applyList = (state, action) => {
      if (action.payload) {
        state.list = action.payload;
        state.status = "succeeded";
      } else {
        state.status = "idle";
      }
    };
    builder
      .addCase(fetchAcademicYears.pending, (state) => {
        if (state.list.length === 0) state.status = "loading";
        state.error = null;
      })
      .addCase(fetchAcademicYears.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.list = action.payload;
      })
      .addCase(fetchAcademicYears.rejected, (state, action) => {
        if (state.list.length === 0) state.status = "failed";
        state.error = action.payload?.errorType || "default";
      })
      .addCase(createAcademicYear.fulfilled, applyList)
      .addCase(updateAcademicYear.fulfilled, applyList)
      .addCase(changeAcademicYearStatus.fulfilled, applyList);
  },
});

export const { clearError } = academicYearsSlice.actions;
export const selectAcademicYearsList = (state) => state.academicYears.list;
export const selectActiveAcademicYear = (state) =>
  state.academicYears.list.find((y) => y.status === "active") || null;
export const selectAcademicYearsStatus = (state) => state.academicYears.status;
export const selectAcademicYearsError = (state) => state.academicYears.error;
export default academicYearsSlice.reducer;
