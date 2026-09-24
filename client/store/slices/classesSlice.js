import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { api } from "../../services/api";
const MOCK_CLASSES = [
  {
    classId: "c_001",
    institutionId: "inst_001",
    departmentId: "d_001",
    academicYearId: "ay_003",
    departmentName: "Computer Science",
    academicYearLabel: "2025–26",
    classCode: "CS-11A",
    name: "Grade 11-A",
    status: "active",
    createdAt: "2025-08-01T08:00:00.000Z",
  },
  {
    classId: "c_002",
    institutionId: "inst_001",
    departmentId: "d_001",
    academicYearId: "ay_003",
    departmentName: "Computer Science",
    academicYearLabel: "2025–26",
    classCode: "CS-11B",
    name: "Grade 11-B",
    status: "active",
    createdAt: "2025-08-01T08:00:00.000Z",
  },
  {
    classId: "c_003",
    institutionId: "inst_001",
    departmentId: "d_001",
    academicYearId: "ay_003",
    departmentName: "Computer Science",
    academicYearLabel: "2025–26",
    classCode: "CS-12A",
    name: "Grade 12-A",
    status: "active",
    createdAt: "2025-08-01T08:00:00.000Z",
  },
  {
    classId: "c_004",
    institutionId: "inst_001",
    departmentId: "d_002",
    academicYearId: "ay_003",
    departmentName: "Mathematics",
    academicYearLabel: "2025–26",
    classCode: "MA-10A",
    name: "Grade 10-A",
    status: "active",
    createdAt: "2025-08-01T08:00:00.000Z",
  },
  {
    classId: "c_005",
    institutionId: "inst_001",
    departmentId: "d_002",
    academicYearId: "ay_003",
    departmentName: "Mathematics",
    academicYearLabel: "2025–26",
    classCode: "MA-10B",
    name: "Grade 10-B",
    status: "inactive",
    createdAt: "2025-08-01T08:00:00.000Z",
  },
  {
    classId: "c_006",
    institutionId: "inst_001",
    departmentId: "d_003",
    academicYearId: "ay_002",
    departmentName: "English",
    academicYearLabel: "2024–25",
    classCode: "EN-09A",
    name: "Grade 9-A",
    status: "inactive",
    createdAt: "2024-08-01T08:00:00.000Z",
  },
];
const MOCK_MODE = true;
let mockClasses = [...MOCK_CLASSES];
export const fetchClasses = createAsyncThunk(
  "classes/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      if (MOCK_MODE)
        return await new Promise((res) =>
          setTimeout(() => res([...mockClasses]), 500),
        );
      return await api.get("/classes");
    } catch (err) {
      return rejectWithValue({
        errorType: err.errorType || "default",
        message: err.message,
      });
    }
  },
);
export const createClass = createAsyncThunk(
  "classes/create",
  async (payload, { rejectWithValue }) => {
    try {
      if (MOCK_MODE) {
        const cls = {
          classId: `c_${Date.now()}`,
          institutionId: "inst_001",
          departmentId: payload.departmentId,
          academicYearId: payload.academicYearId,
          departmentName: payload.departmentName,
          academicYearLabel: payload.academicYearLabel,
          classCode: payload.classCode,
          name: payload.name,
          status: "active",
          createdAt: new Date().toISOString(),
        };
        mockClasses = [cls, ...mockClasses];
        return await new Promise((res) => setTimeout(() => res(cls), 500));
      }
      return await api.post("/classes", payload);
    } catch (err) {
      return rejectWithValue({
        errorType: err.errorType || "default",
        message: err.message,
      });
    }
  },
);
export const updateClass = createAsyncThunk(
  "classes/update",
  async ({ classId, ...payload }, { rejectWithValue }) => {
    try {
      if (MOCK_MODE) {
        mockClasses = mockClasses.map((c) =>
          c.classId === classId ? { ...c, ...payload } : c,
        );
        return await new Promise((res) =>
          setTimeout(
            () => res(mockClasses.find((c) => c.classId === classId)),
            500,
          ),
        );
      }
      return await api.patch(`/classes/${classId}`, payload);
    } catch (err) {
      return rejectWithValue({
        errorType: err.errorType || "default",
        message: err.message,
      });
    }
  },
);
export const changeClassStatus = createAsyncThunk(
  "classes/changeStatus",
  async ({ classId, status }, { rejectWithValue }) => {
    try {
      if (MOCK_MODE) {
        mockClasses = mockClasses.map((c) =>
          c.classId === classId ? { ...c, status } : c,
        );
        return await new Promise((res) =>
          setTimeout(
            () => res(mockClasses.find((c) => c.classId === classId)),
            500,
          ),
        );
      }
      return await api.patch(`/classes/${classId}/status`, { status });
    } catch (err) {
      return rejectWithValue({
        errorType: err.errorType || "default",
        message: err.message,
      });
    }
  },
);
const classesSlice = createSlice({
  name: "classes",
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
      state.list = state.list.map((c) =>
        c.classId === action.payload.classId ? action.payload : c,
      );
    };
    builder
      .addCase(fetchClasses.pending, pending)
      .addCase(fetchClasses.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.list = action.payload;
      })
      .addCase(fetchClasses.rejected, rejected)
      .addCase(createClass.pending, pending)
      .addCase(createClass.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.list = [action.payload, ...state.list];
      })
      .addCase(createClass.rejected, rejected)
      .addCase(updateClass.pending, pending)
      .addCase(updateClass.fulfilled, updateOne)
      .addCase(updateClass.rejected, rejected)
      .addCase(changeClassStatus.pending, pending)
      .addCase(changeClassStatus.fulfilled, updateOne)
      .addCase(changeClassStatus.rejected, rejected);
  },
});
export const { clearError } = classesSlice.actions;
export const selectClassesList = (state) => state.classes.list;
export const selectClassesStatus = (state) => state.classes.status;
export const selectClassesError = (state) => state.classes.error;
export default classesSlice.reducer;
