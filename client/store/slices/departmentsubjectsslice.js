import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { api } from "../../services/api";
const MOCK_DEPARTMENT_SUBJECTS = [
  {
    departmentSubjectId: "ds_001",
    institutionId: "inst_001",
    departmentId: "d_001",
    subjectId: "s_001",
    subjectName: "Physics",
    subjectCode: "PHY",
    status: "active",
  },
  {
    departmentSubjectId: "ds_002",
    institutionId: "inst_001",
    departmentId: "d_001",
    subjectId: "s_002",
    subjectName: "Mathematics",
    subjectCode: "MATH",
    status: "active",
  },
  {
    departmentSubjectId: "ds_003",
    institutionId: "inst_001",
    departmentId: "d_001",
    subjectId: "s_004",
    subjectName: "Computer Science",
    subjectCode: "CS",
    status: "active",
  },
  {
    departmentSubjectId: "ds_004",
    institutionId: "inst_001",
    departmentId: "d_002",
    subjectId: "s_002",
    subjectName: "Mathematics",
    subjectCode: "MATH",
    status: "active",
  },
  {
    departmentSubjectId: "ds_005",
    institutionId: "inst_001",
    departmentId: "d_002",
    subjectId: "s_006",
    subjectName: "Chemistry",
    subjectCode: "CHEM",
    status: "inactive",
  },
  {
    departmentSubjectId: "ds_006",
    institutionId: "inst_001",
    departmentId: "d_003",
    subjectId: "s_003",
    subjectName: "English",
    subjectCode: "ENG",
    status: "active",
  },
  {
    departmentSubjectId: "ds_007",
    institutionId: "inst_001",
    departmentId: "d_003",
    subjectId: "s_007",
    subjectName: "History",
    subjectCode: "HIST",
    status: "active",
  },
];

const MOCK_MODE = true;
let mockDeptSubjects = [...MOCK_DEPARTMENT_SUBJECTS];
export const fetchDepartmentSubjects = createAsyncThunk(
  "departmentSubjects/fetchByDepartment",
  async (departmentId, { rejectWithValue }) => {
    try {
      if (MOCK_MODE) {
        const records = mockDeptSubjects.filter(
          (ds) => ds.departmentId === departmentId,
        );
        return await new Promise((res) =>
          setTimeout(() => res({ departmentId, records }), 400),
        );
      }
      const records = await api.get(`/departments/${departmentId}/subjects`);
      return { departmentId, records };
    } catch (err) {
      return rejectWithValue({
        errorType: err.errorType || "default",
        message: err.message,
      });
    }
  },
);
export const assignSubjectToDepartment = createAsyncThunk(
  "departmentSubjects/assign",
  async (
    { departmentId, subjectId, subjectName, subjectCode },
    { rejectWithValue },
  ) => {
    try {
      if (MOCK_MODE) {
        const existing = mockDeptSubjects.find(
          (ds) =>
            ds.departmentId === departmentId && ds.subjectId === subjectId,
        );
        if (existing && existing.status === "active") {
          return rejectWithValue({
            errorType: "Conflict",
            message: "This subject is already assigned to this department.",
          });
        }
        if (existing && existing.status === "inactive") {
          mockDeptSubjects = mockDeptSubjects.map((ds) =>
            ds.departmentSubjectId === existing.departmentSubjectId
              ? { ...ds, status: "active" }
              : ds,
          );
          const updated = mockDeptSubjects.find(
            (ds) => ds.departmentSubjectId === existing.departmentSubjectId,
          );
          return await new Promise((res) =>
            setTimeout(() => res({ departmentId, record: updated }), 400),
          );
        }
        const record = {
          departmentSubjectId: `ds_${Date.now()}`,
          institutionId: "inst_001",
          departmentId,
          subjectId,
          subjectName,
          subjectCode,
          status: "active",
        };
        mockDeptSubjects = [...mockDeptSubjects, record];
        return await new Promise((res) =>
          setTimeout(() => res({ departmentId, record }), 400),
        );
      }
      const record = await api.post(`/departments/${departmentId}/subjects`, {
        subjectId,
      });
      return { departmentId, record };
    } catch (err) {
      return rejectWithValue({
        errorType: err.errorType || "default",
        message: err.message,
      });
    }
  },
);
export const removeSubjectFromDepartment = createAsyncThunk(
  "departmentSubjects/remove",
  async ({ departmentId, departmentSubjectId }, { rejectWithValue }) => {
    try {
      if (MOCK_MODE) {
        mockDeptSubjects = mockDeptSubjects.map((ds) =>
          ds.departmentSubjectId === departmentSubjectId
            ? { ...ds, status: "inactive" }
            : ds,
        );
        return await new Promise((res) =>
          setTimeout(
            () =>
              res({
                departmentId,
                record: mockDeptSubjects.find(
                  (ds) => ds.departmentSubjectId === departmentSubjectId,
                ),
              }),
            400,
          ),
        );
      }
      const record = await api.patch(
        `/departments/${departmentId}/subjects/${departmentSubjectId}/status`,
        { status: "inactive" },
      );
      return { departmentId, record };
    } catch (err) {
      return rejectWithValue({
        errorType: err.errorType || "default",
        message: err.message,
      });
    }
  },
);
const departmentSubjectsSlice = createSlice({
  name: "departmentSubjects",
  initialState: {
    byDepartment: {},
    status: "idle",
    error: null,
  },
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDepartmentSubjects.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchDepartmentSubjects.fulfilled, (state, action) => {
        const { departmentId, records } = action.payload;
        state.status = "succeeded";
        state.byDepartment[departmentId] = records;
      })
      .addCase(fetchDepartmentSubjects.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload?.errorType || "default";
      })
      .addCase(assignSubjectToDepartment.fulfilled, (state, action) => {
        const { departmentId, record } = action.payload;
        if (!state.byDepartment[departmentId])
          state.byDepartment[departmentId] = [];
        const idx = state.byDepartment[departmentId].findIndex(
          (ds) => ds.departmentSubjectId === record.departmentSubjectId,
        );
        if (idx !== -1) {
          state.byDepartment[departmentId][idx] = record;
        } else {
          state.byDepartment[departmentId] = [
            ...state.byDepartment[departmentId],
            record,
          ];
        }
      })
      .addCase(removeSubjectFromDepartment.fulfilled, (state, action) => {
        const { departmentId, record } = action.payload;
        if (state.byDepartment[departmentId]) {
          state.byDepartment[departmentId] = state.byDepartment[
            departmentId
          ].map((ds) =>
            ds.departmentSubjectId === record.departmentSubjectId ? record : ds,
          );
        }
      });
  },
});
export const { clearError } = departmentSubjectsSlice.actions;
export const selectDepartmentSubjects = (departmentId) => (state) =>
  state.departmentSubjects.byDepartment[departmentId] || [];
export const selectDepartmentSubjectsStatus = (state) =>
  state.departmentSubjects.status;
export const selectDepartmentSubjectsError = (state) =>
  state.departmentSubjects.error;
export default departmentSubjectsSlice.reducer;
