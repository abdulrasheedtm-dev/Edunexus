import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { api } from "../../services/api";
const MOCK_SUBJECTS = [
  {
    subjectId: "s_001",
    institutionId: "inst_001",
    subjectCode: "PHY",
    name: "Physics",
    status: "active",
    createdAt: "2024-08-01T08:00:00.000Z",
  },
  {
    subjectId: "s_002",
    institutionId: "inst_001",
    subjectCode: "MATH",
    name: "Mathematics",
    status: "active",
    createdAt: "2024-08-01T08:00:00.000Z",
  },
  {
    subjectId: "s_003",
    institutionId: "inst_001",
    subjectCode: "ENG",
    name: "English",
    status: "active",
    createdAt: "2024-08-01T08:00:00.000Z",
  },
  {
    subjectId: "s_004",
    institutionId: "inst_001",
    subjectCode: "CS",
    name: "Computer Science",
    status: "active",
    createdAt: "2024-08-01T08:00:00.000Z",
  },
  {
    subjectId: "s_005",
    institutionId: "inst_001",
    subjectCode: "BIO",
    name: "Biology",
    status: "active",
    createdAt: "2024-08-01T08:00:00.000Z",
  },
  {
    subjectId: "s_006",
    institutionId: "inst_001",
    subjectCode: "CHEM",
    name: "Chemistry",
    status: "inactive",
    createdAt: "2024-09-01T08:00:00.000Z",
  },
  {
    subjectId: "s_007",
    institutionId: "inst_001",
    subjectCode: "HIST",
    name: "History",
    status: "active",
    createdAt: "2024-09-01T08:00:00.000Z",
  },
  {
    subjectId: "s_008",
    institutionId: "inst_001",
    subjectCode: "URDU",
    name: "Urdu",
    status: "active",
    createdAt: "2024-09-01T08:00:00.000Z",
  },
];
const MOCK_MODE = true;
let mockSubjects = [...MOCK_SUBJECTS];
export const fetchSubjects = createAsyncThunk(
  "subjects/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      if (MOCK_MODE)
        return await new Promise((res) =>
          setTimeout(() => res([...mockSubjects]), 500),
        );
      return await api.get("/subjects");
    } catch (err) {
      return rejectWithValue({
        errorType: err.errorType || "default",
        message: err.message,
      });
    }
  },
);
export const createSubject = createAsyncThunk(
  "subjects/create",
  async (payload, { rejectWithValue }) => {
    try {
      if (MOCK_MODE) {
        const subject = {
          subjectId: `s_${Date.now()}`,
          institutionId: "inst_001",
          subjectCode: payload.subjectCode,
          name: payload.name,
          status: "active",
          createdAt: new Date().toISOString(),
        };
        mockSubjects = [subject, ...mockSubjects];
        return await new Promise((res) => setTimeout(() => res(subject), 500));
      }
      return await api.post("/subjects", payload);
    } catch (err) {
      return rejectWithValue({
        errorType: err.errorType || "default",
        message: err.message,
      });
    }
  },
);
export const updateSubject = createAsyncThunk(
  "subjects/update",
  async ({ subjectId, ...payload }, { rejectWithValue }) => {
    try {
      if (MOCK_MODE) {
        mockSubjects = mockSubjects.map((s) =>
          s.subjectId === subjectId ? { ...s, ...payload } : s,
        );
        return await new Promise((res) =>
          setTimeout(
            () => res(mockSubjects.find((s) => s.subjectId === subjectId)),
            500,
          ),
        );
      }
      return await api.patch(`/subjects/${subjectId}`, payload);
    } catch (err) {
      return rejectWithValue({
        errorType: err.errorType || "default",
        message: err.message,
      });
    }
  },
);
export const changeSubjectStatus = createAsyncThunk(
  "subjects/changeStatus",
  async ({ subjectId, status }, { rejectWithValue }) => {
    try {
      if (MOCK_MODE) {
        mockSubjects = mockSubjects.map((s) =>
          s.subjectId === subjectId ? { ...s, status } : s,
        );
        return await new Promise((res) =>
          setTimeout(
            () => res(mockSubjects.find((s) => s.subjectId === subjectId)),
            500,
          ),
        );
      }
      return await api.patch(`/subjects/${subjectId}/status`, { status });
    } catch (err) {
      return rejectWithValue({
        errorType: err.errorType || "default",
        message: err.message,
      });
    }
  },
);
const subjectsSlice = createSlice({
  name: "subjects",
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
      state.list = state.list.map((s) =>
        s.subjectId === action.payload.subjectId ? action.payload : s,
      );
    };
    builder
      .addCase(fetchSubjects.pending, pending)
      .addCase(fetchSubjects.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.list = action.payload;
      })
      .addCase(fetchSubjects.rejected, rejected)
      .addCase(createSubject.pending, pending)
      .addCase(createSubject.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.list = [action.payload, ...state.list];
      })
      .addCase(createSubject.rejected, rejected)
      .addCase(updateSubject.pending, pending)
      .addCase(updateSubject.fulfilled, updateOne)
      .addCase(updateSubject.rejected, rejected)
      .addCase(changeSubjectStatus.pending, pending)
      .addCase(changeSubjectStatus.fulfilled, updateOne)
      .addCase(changeSubjectStatus.rejected, rejected);
  },
});
export const { clearError } = subjectsSlice.actions;
export const selectSubjectsList = (state) => state.subjects.list;
export const selectSubjectsStatus = (state) => state.subjects.status;
export const selectSubjectsError = (state) => state.subjects.error;
export default subjectsSlice.reducer;
