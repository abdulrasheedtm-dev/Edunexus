import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { api } from "../../services/api";
import { loadAssessments } from "../../services/lookups";
import { localDay } from "../../services/format";
import { toRejection } from "../../services/errorType";

export const assessmentKey = (a) =>
  `${a.academicYear}|${a.className}|${a.subjectCode}|${a.title}|${a.assessmentDate}`;

async function loadAll() {
  const rows = await loadAssessments();
  return rows.map((a) => ({
    assessmentId: assessmentKey(a),
    className: a.className,
    subjectCode: a.subjectCode,
    subjectName: a.subjectName,
    academicYear: a.academicYear,
    title: a.title,
    assessmentType: a.assessmentType,
    assessmentDate: localDay(a.assessmentDate),
    assessmentDateRaw: a.assessmentDate,
    maximumMark: a.maximumMark,
    status: a.status,
  }));
}

async function loadAllSafe() {
  try {
    return await loadAll();
  } catch {
    return null;
  }
}

function write(type, call) {
  return createAsyncThunk(type, async (arg, { rejectWithValue }) => {
    try {
      await call(arg);
      return await loadAllSafe();
    } catch (err) {
      return rejectWithValue(toRejection(err));
    }
  });
}

export const fetchAssessments = createAsyncThunk(
  "assessments/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      return await loadAll();
    } catch (err) {
      return rejectWithValue(toRejection(err));
    }
  },
);

export const createAssessment = write(
  "assessments/create",
  ({
    className,
    subjectCode,
    academicYear,
    title,
    assessmentType,
    assessmentDate,
    maximumMark,
  }) =>
    api.post("/assessment", {
      className,
      subjectCode,
      academicYear,
      title,
      assessmentType,
      assessmentDate,
      maximumMark,
    }),
);

export const updateAssessment = write(
  "assessments/update",
  ({
    academicYear,
    className,
    subjectCode,
    oldTitle,
    oldAssessmentDate,
    title,
    assessmentType,
    assessmentDate,
    maximumMark,
  }) =>
    api.patchText("/assessment", {
      academicYear,
      className,
      subjectCode,
      oldTitle,
      oldAssessmentDate,
      title,
      assessmentType,
      assessmentDate,
      maximumMark,
    }),
);

export const changeAssessmentStatus = write(
  "assessments/changeStatus",
  ({
    academicYear,
    className,
    subjectCode,
    oldTitle,
    oldAssessmentDate,
    status,
  }) =>
    api.patchText("/assessment/status", {
      academicYear,
      className,
      subjectCode,
      oldTitle,
      oldAssessmentDate,
      status,
    }),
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
    const applyList = (state, action) => {
      if (action.payload) {
        state.list = action.payload;
        state.status = "succeeded";
      } else {
        state.status = "idle";
      }
    };
    builder
      .addCase(fetchAssessments.pending, (state) => {
        if (state.list.length === 0) state.status = "loading";
        state.error = null;
      })
      .addCase(fetchAssessments.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.list = action.payload;
      })
      .addCase(fetchAssessments.rejected, (state, action) => {
        if (state.list.length === 0) state.status = "failed";
        state.error = action.payload?.errorType || "default";
      })
      .addCase(createAssessment.fulfilled, applyList)
      .addCase(updateAssessment.fulfilled, applyList)
      .addCase(changeAssessmentStatus.fulfilled, applyList);
  },
});

export const { clearError } = assessmentsSlice.actions;
export const selectAssessmentsList = (state) => state.assessments.list;
export const selectAssessmentsStatus = (state) => state.assessments.status;
export const selectAssessmentsError = (state) => state.assessments.error;
export default assessmentsSlice.reducer;
