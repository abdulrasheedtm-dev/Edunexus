import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { api } from "../../services/api";
import { fetchAll } from "../../services/lookups";
import { toDay } from "../../services/format";
import { toRejection } from "../../services/errorType";

async function loadTeachers() {
  const rows = await fetchAll("/teacher", {}, (r) => ({
    rows: r?.data || [],
    pagination: r?.pagination,
  }));
  return rows.map((t) => ({
    institutionalId: t.institutionalId,
    name: t.name,
    dateOfBirth: toDay(t.dateOfBirth),
    contactInformation: t.contactInformation || "",
    qualification: Array.isArray(t.qualification)
      ? t.qualification
      : t.qualification
        ? [t.qualification]
        : [],
    specialization: t.specialization || "",
    joiningDate: toDay(t.joiningDate),
    status: t.status,
  }));
}

async function loadTeachersSafe() {
  try {
    return await loadTeachers();
  } catch {
    return null;
  }
}

async function loadAssignments(institutionalId) {
  const res = await api.get("/teacherassignment", { institutionalId });
  return (res?.data || []).map((a, i) => ({
    teacherAssignmentId: `${a.academicYear}|${a.className}|${a.subjectName}|${i}`,
    className: a.className,
    subjectName: a.subjectName,
    academicYear: a.academicYear,
    academicYearLabel: a.academicYear,
    status: a.status,
  }));
}

function profileBody({
  institutionalId,
  dateOfBirth,
  contactInformation,
  joiningDate,
  qualification,
  specialization,
}) {
  const body = {
    institutionalId,
    dateOfBirth,
    contactInformation,
    joiningDate,
    qualification,
  };
  if (specialization && specialization.trim())
    body.specialization = specialization.trim();
  return body;
}

function writeTeacher(type, call) {
  return createAsyncThunk(type, async (arg, { rejectWithValue }) => {
    try {
      await call(arg);
      return await loadTeachersSafe();
    } catch (err) {
      return rejectWithValue(toRejection(err));
    }
  });
}

function writeAssignment(type, call) {
  return createAsyncThunk(type, async (arg, { rejectWithValue }) => {
    try {
      await call(arg);
      return {
        institutionalId: arg.institutionalId,
        list: await loadAssignments(arg.institutionalId),
      };
    } catch (err) {
      return rejectWithValue({
        institutionalId: arg.institutionalId,
        ...toRejection(err),
      });
    }
  });
}

export const fetchTeachers = createAsyncThunk(
  "teachers/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      return await loadTeachers();
    } catch (err) {
      return rejectWithValue(toRejection(err));
    }
  },
);

export const createTeacher = writeTeacher("teachers/create", (arg) =>
  api.postText("/teacher", profileBody(arg)),
);
export const updateTeacher = writeTeacher("teachers/update", (arg) =>
  api.patchText("/teacher", profileBody(arg)),
);
export const changeTeacherStatus = writeTeacher(
  "teachers/changeStatus",
  ({ institutionalId, status }) =>
    api.patchText("/teacher/status", { institutionalId, status }),
);

export const fetchTeacherAssignments = createAsyncThunk(
  "teachers/fetchAssignments",
  async (institutionalId, { rejectWithValue }) => {
    try {
      return { institutionalId, list: await loadAssignments(institutionalId) };
    } catch (err) {
      return rejectWithValue({ institutionalId, ...toRejection(err) });
    }
  },
);

export const createAssignment = writeAssignment(
  "teachers/createAssignment",
  ({ institutionalId, departmentCode, academicYear, className, subjectCode }) =>
    api.postText("/teacherassignment", {
      institutionalId,
      departmentCode,
      academicYear,
      className,
      subjectCode,
    }),
);
export const changeAssignmentStatus = writeAssignment(
  "teachers/changeAssignmentStatus",
  ({
    institutionalId,
    departmentCode,
    academicYear,
    className,
    subjectCode,
    status,
  }) =>
    api.patchText("/teacherassignment", {
      institutionalId,
      departmentCode,
      academicYear,
      className,
      subjectCode,
      status,
    }),
);

const EMPTY = [];

const teachersSlice = createSlice({
  name: "teachers",
  initialState: {
    list: [],
    status: "idle",
    error: null,
    assignments: {},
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
    const entry = (state, id) => {
      if (!state.assignments[id])
        state.assignments[id] = { list: [], status: "idle" };
      return state.assignments[id];
    };
    const setAssignments = (state, action) => {
      const e = entry(state, action.payload.institutionalId);
      e.list = action.payload.list;
      e.status = "succeeded";
    };
    builder
      .addCase(fetchTeachers.pending, (state) => {
        if (state.list.length === 0) state.status = "loading";
        state.error = null;
      })
      .addCase(fetchTeachers.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.list = action.payload;
      })
      .addCase(fetchTeachers.rejected, (state, action) => {
        if (state.list.length === 0) state.status = "failed";
        state.error = action.payload?.errorType || "default";
      })
      .addCase(createTeacher.fulfilled, applyList)
      .addCase(updateTeacher.fulfilled, applyList)
      .addCase(changeTeacherStatus.fulfilled, applyList)
      .addCase(fetchTeacherAssignments.pending, (state, action) => {
        const e = entry(state, action.meta.arg);
        if (e.list.length === 0) e.status = "loading";
      })
      .addCase(fetchTeacherAssignments.fulfilled, setAssignments)
      .addCase(fetchTeacherAssignments.rejected, (state, action) => {
        const e = entry(
          state,
          action.payload?.institutionalId || action.meta.arg,
        );
        if (e.list.length === 0) e.status = "failed";
      })
      .addCase(createAssignment.fulfilled, setAssignments)
      .addCase(changeAssignmentStatus.fulfilled, setAssignments);
  },
});

export const { clearError } = teachersSlice.actions;
export const selectTeachersList = (state) => state.teachers.list;
export const selectTeachersStatus = (state) => state.teachers.status;
export const selectTeachersError = (state) => state.teachers.error;
export const selectTeacherAssignments = (institutionalId) => (state) =>
  state.teachers.assignments[institutionalId]?.list || EMPTY;
export const selectTeacherAssignmentsStatus = (institutionalId) => (state) =>
  state.teachers.assignments[institutionalId]?.status || "idle";
export default teachersSlice.reducer;
