import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { api } from "../../services/api";
import { toRejection } from "../../services/errorType";

async function loadLinks(departmentCode) {
  const res = await api.get("/departmentsubject", { departmentCode });
  return (res?.data || []).map((r) => ({
    subjectCode: r.subjectCode,
    subjectName: r.name,
    status: r.status ?? r.linkStatus ?? "active",
  }));
}

export const fetchDepartmentSubjects = createAsyncThunk(
  "departmentSubjects/fetch",
  async (departmentCode, { rejectWithValue }) => {
    try {
      return { departmentCode, list: await loadLinks(departmentCode) };
    } catch (err) {
      return rejectWithValue({ departmentCode, ...toRejection(err) });
    }
  },
);

export const assignSubjectToDepartment = createAsyncThunk(
  "departmentSubjects/assign",
  async ({ departmentCode, subjectCode }, { rejectWithValue }) => {
    try {
      try {
        await api.postText("/departmentsubject", {
          departmentCode,
          subjectCode,
        });
      } catch (err) {
        if (err?.status !== 409) throw err;
        await api.patchText("/departmentsubject/status", {
          departmentCode,
          subjectCode,
          status: "active",
        });
      }
      return { departmentCode, list: await loadLinks(departmentCode) };
    } catch (err) {
      return rejectWithValue({ departmentCode, ...toRejection(err) });
    }
  },
);

export const removeSubjectFromDepartment = createAsyncThunk(
  "departmentSubjects/remove",
  async ({ departmentCode, subjectCode }, { rejectWithValue }) => {
    try {
      await api.patchText("/departmentsubject/status", {
        departmentCode,
        subjectCode,
        status: "inactive",
      });
      return { departmentCode, list: await loadLinks(departmentCode) };
    } catch (err) {
      return rejectWithValue({ departmentCode, ...toRejection(err) });
    }
  },
);

const EMPTY = [];

const departmentSubjectsSlice = createSlice({
  name: "departmentSubjects",
  initialState: {
    byDepartment: {},
  },
  reducers: {
    clearError: (state) => {
      Object.values(state.byDepartment).forEach((d) => {
        d.error = null;
      });
    },
  },
  extraReducers: (builder) => {
    const entry = (state, code) => {
      if (!state.byDepartment[code]) {
        state.byDepartment[code] = { list: [], status: "idle", error: null };
      }
      return state.byDepartment[code];
    };
    builder
      .addCase(fetchDepartmentSubjects.pending, (state, action) => {
        const e = entry(state, action.meta.arg);
        e.status = "loading";
        e.error = null;
      })
      .addCase(fetchDepartmentSubjects.fulfilled, (state, action) => {
        const e = entry(state, action.payload.departmentCode);
        e.status = "succeeded";
        e.list = action.payload.list;
      })
      .addCase(fetchDepartmentSubjects.rejected, (state, action) => {
        const e = entry(
          state,
          action.payload?.departmentCode || action.meta.arg,
        );
        e.status = "failed";
        e.error = action.payload?.errorType || "default";
      })
      .addCase(assignSubjectToDepartment.fulfilled, (state, action) => {
        entry(state, action.payload.departmentCode).list = action.payload.list;
      })
      .addCase(removeSubjectFromDepartment.fulfilled, (state, action) => {
        entry(state, action.payload.departmentCode).list = action.payload.list;
      });
  },
});

export const { clearError } = departmentSubjectsSlice.actions;
export const selectDepartmentSubjects = (departmentCode) => (state) =>
  state.departmentSubjects.byDepartment[departmentCode]?.list || EMPTY;
export const selectDepartmentSubjectsStatus = (departmentCode) => (state) =>
  state.departmentSubjects.byDepartment[departmentCode]?.status || "idle";
export const selectDepartmentSubjectsError = (departmentCode) => (state) =>
  state.departmentSubjects.byDepartment[departmentCode]?.error || null;
export default departmentSubjectsSlice.reducer;
