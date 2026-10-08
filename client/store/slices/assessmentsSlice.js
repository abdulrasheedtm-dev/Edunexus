import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { api } from "../../services/api";
const TODAY = new Date().toISOString().split("T")[0];
const YESTERDAY = new Date(Date.now() - 86400000).toISOString().split("T")[0];
const TOMORROW = new Date(Date.now() + 86400000).toISOString().split("T")[0];
const MOCK_ASSESSMENTS = [
  {
    assessmentId: "as_001",
    institutionId: "inst_001",
    classId: "c_001",
    className: "Grade 11-A",
    subjectId: "s_001",
    subjectCode: "PHY",
    subjectName: "Physics",
    academicYearId: "ay_003",
    academicYearLabel: "2025–26",
    title: "Unit Test 1 — Mechanics",
    assessmentType: "unit_test",
    assessmentDate: YESTERDAY,
    maximumMark: 25,
    status: "completed",
    createdAt: "2025-09-01T08:00:00.000Z",
  },
  {
    assessmentId: "as_002",
    institutionId: "inst_001",
    classId: "c_002",
    className: "Grade 11-B",
    subjectId: "s_001",
    subjectCode: "PHY",
    subjectName: "Physics",
    academicYearId: "ay_003",
    academicYearLabel: "2025–26",
    title: "Unit Test 1 — Mechanics",
    assessmentType: "unit_test",
    assessmentDate: YESTERDAY,
    maximumMark: 25,
    status: "completed",
    createdAt: "2025-09-01T08:00:00.000Z",
  },
  {
    assessmentId: "as_003",
    institutionId: "inst_001",
    classId: "c_001",
    className: "Grade 11-A",
    subjectId: "s_002",
    subjectCode: "MATH",
    subjectName: "Mathematics",
    academicYearId: "ay_003",
    academicYearLabel: "2025–26",
    title: "Mid-Term Examination",
    assessmentType: "mid_term",
    assessmentDate: TOMORROW,
    maximumMark: 50,
    status: "scheduled",
    createdAt: "2025-09-10T08:00:00.000Z",
  },
  {
    assessmentId: "as_004",
    institutionId: "inst_001",
    classId: "c_004",
    className: "Grade 10-A",
    subjectId: "s_002",
    subjectCode: "MATH",
    subjectName: "Mathematics",
    academicYearId: "ay_003",
    academicYearLabel: "2025–26",
    title: "Assignment 1 — Algebra",
    assessmentType: "assignment",
    assessmentDate: TODAY,
    maximumMark: 10,
    status: "scheduled",
    createdAt: "2025-09-15T08:00:00.000Z",
  },
  {
    assessmentId: "as_005",
    institutionId: "inst_001",
    classId: "c_002",
    className: "Grade 11-B",
    subjectId: "s_003",
    subjectCode: "ENG",
    subjectName: "English",
    academicYearId: "ay_003",
    academicYearLabel: "2025–26",
    title: "Essay Writing Assessment",
    assessmentType: "assignment",
    assessmentDate: YESTERDAY,
    maximumMark: 20,
    status: "cancelled",
    createdAt: "2025-09-05T08:00:00.000Z",
  },
  {
    assessmentId: "as_006",
    institutionId: "inst_001",
    classId: "c_001",
    className: "Grade 11-A",
    subjectId: "s_001",
    subjectCode: "PHY",
    subjectName: "Physics",
    academicYearId: "ay_003",
    academicYearLabel: "2025–26",
    title: "Final Examination",
    assessmentType: "final_exam",
    assessmentDate: TOMORROW,
    maximumMark: 100,
    status: "scheduled",
    createdAt: "2025-09-20T08:00:00.000Z",
  },
];
const MOCK_MODE = true;
let mockAssessments = [...MOCK_ASSESSMENTS];
export const fetchAssessments = createAsyncThunk(
  "assessments/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      if (MOCK_MODE)
        return await new Promise((res) =>
          setTimeout(() => res([...mockAssessments]), 500),
        );
      return await api.get("/assessments");
    } catch (err) {
      return rejectWithValue({
        errorType: err.errorType || "default",
        message: err.message,
      });
    }
  },
);
export const createAssessment = createAsyncThunk(
  "assessments/create",
  async (payload, { rejectWithValue }) => {
    try {
      if (MOCK_MODE) {
        const assessment = {
          assessmentId: `as_${Date.now()}`,
          institutionId: "inst_001",
          classId: payload.classId,
          className: payload.className,
          subjectId: payload.subjectId,
          subjectCode: payload.subjectCode,
          subjectName: payload.subjectName,
          academicYearId: payload.academicYearId,
          academicYearLabel: payload.academicYearLabel,
          title: payload.title,
          assessmentType: payload.assessmentType,
          assessmentDate: payload.assessmentDate,
          maximumMark: Number(payload.maximumMark),
          status: "scheduled",
          createdAt: new Date().toISOString(),
        };
        mockAssessments = [assessment, ...mockAssessments];
        return await new Promise((res) =>
          setTimeout(() => res(assessment), 500),
        );
      }
      return await api.post("/assessments", payload);
    } catch (err) {
      return rejectWithValue({
        errorType: err.errorType || "default",
        message: err.message,
      });
    }
  },
);
export const updateAssessment = createAsyncThunk(
  "assessments/update",
  async ({ assessmentId, ...payload }, { rejectWithValue }) => {
    try {
      if (MOCK_MODE) {
        mockAssessments = mockAssessments.map((a) =>
          a.assessmentId === assessmentId ? { ...a, ...payload } : a,
        );
        return await new Promise((res) =>
          setTimeout(
            () =>
              res(mockAssessments.find((a) => a.assessmentId === assessmentId)),
            500,
          ),
        );
      }
      return await api.patch(`/assessments/${assessmentId}`, payload);
    } catch (err) {
      return rejectWithValue({
        errorType: err.errorType || "default",
        message: err.message,
      });
    }
  },
);
export const changeAssessmentStatus = createAsyncThunk(
  "assessments/changeStatus",
  async ({ assessmentId, status }, { rejectWithValue }) => {
    try {
      if (MOCK_MODE) {
        const current = mockAssessments.find(
          (a) => a.assessmentId === assessmentId,
        );
        if (current?.status !== "scheduled") {
          return rejectWithValue({
            errorType: "BadRequest",
            message:
              "Only scheduled assessments can be completed or cancelled.",
          });
        }
        mockAssessments = mockAssessments.map((a) =>
          a.assessmentId === assessmentId ? { ...a, status } : a,
        );
        return await new Promise((res) =>
          setTimeout(
            () =>
              res(mockAssessments.find((a) => a.assessmentId === assessmentId)),
            500,
          ),
        );
      }
      return await api.patch(`/assessments/${assessmentId}/status`, { status });
    } catch (err) {
      return rejectWithValue({
        errorType: err.errorType || "default",
        message: err.message,
      });
    }
  },
);
const assessmentsSlice = createSlice({
  name: "assessments",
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
      state.list = state.list.map((a) =>
        a.assessmentId === action.payload.assessmentId ? action.payload : a,
      );
    };
    builder
      .addCase(fetchAssessments.pending, pending)
      .addCase(fetchAssessments.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.list = action.payload;
      })
      .addCase(fetchAssessments.rejected, rejected)
      .addCase(createAssessment.pending, pending)
      .addCase(createAssessment.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.list = [action.payload, ...state.list];
      })
      .addCase(createAssessment.rejected, rejected)
      .addCase(updateAssessment.pending, pending)
      .addCase(updateAssessment.fulfilled, updateOne)
      .addCase(updateAssessment.rejected, rejected)
      .addCase(changeAssessmentStatus.pending, pending)
      .addCase(changeAssessmentStatus.fulfilled, updateOne)
      .addCase(changeAssessmentStatus.rejected, rejected);
  },
});

export const { clearError } = assessmentsSlice.actions;

export const selectAssessmentsList = (state) => state.assessments.list;
export const selectAssessmentsStatus = (state) => state.assessments.status;
export const selectAssessmentsError = (state) => state.assessments.error;

export default assessmentsSlice.reducer;
