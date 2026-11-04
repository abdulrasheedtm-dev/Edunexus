import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { api } from "../../services/api";
import { fetchAll } from "../../services/lookups";
import { toDay } from "../../services/format";
import { toRejection } from "../../services/errorType";

async function loadStudents() {
  const rows = await fetchAll("/student", {}, (r) => ({
    rows: r?.data || [],
    pagination: r?.pagination,
  }));
  return rows.map((s) => ({
    institutionalId: s.institutionalId,
    name: s.name,
    dateOfBirth: toDay(s.dateOfBirth),
    contactInformation: s.contactInformation || "",
    status: s.status,
  }));
}

async function loadStudentsSafe() {
  try {
    return await loadStudents();
  } catch {
    return null;
  }
}

async function loadEnrollmentsFor(institutionalId) {
  const res = await api.get("/studentenrollment", { institutionalId });
  return (res?.data || []).map((e) => ({
    className: e.className,
    academicYear: e.academicYear ?? e.acadmicYear,
    status: e.status,
  }));
}

function writeStudent(type, call) {
  return createAsyncThunk(type, async (arg, { rejectWithValue }) => {
    try {
      await call(arg);
      return await loadStudentsSafe();
    } catch (err) {
      return rejectWithValue(toRejection(err));
    }
  });
}

function writeEnrollment(type, call) {
  return createAsyncThunk(type, async (arg, { rejectWithValue }) => {
    try {
      await call(arg);
      return {
        institutionalId: arg.institutionalId,
        list: await loadEnrollmentsFor(arg.institutionalId),
      };
    } catch (err) {
      return rejectWithValue({
        institutionalId: arg.institutionalId,
        ...toRejection(err),
      });
    }
  });
}

export const fetchStudents = createAsyncThunk(
  "students/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      return await loadStudents();
    } catch (err) {
      return rejectWithValue(toRejection(err));
    }
  },
);

export const createStudent = writeStudent(
  "students/create",
  ({ name, dateOfBirth, contactInformation }) =>
    api.postText("/student", { name, dateOfBirth, contactInformation }),
);
export const updateStudent = writeStudent(
  "students/update",
  ({ institutionalId, name, dateOfBirth, contactInformation }) =>
    api.patchText("/student", {
      institutionalId,
      name,
      dateOfBirth,
      contactInformation,
    }),
);
export const changeStudentStatus = writeStudent(
  "students/changeStatus",
  ({ institutionalId, status }) =>
    api.patchText("/student/status", { institutionalId, status }),
);

export const fetchStudentEnrollments = createAsyncThunk(
  "students/fetchEnrollments",
  async (institutionalId, { rejectWithValue }) => {
    try {
      return {
        institutionalId,
        list: await loadEnrollmentsFor(institutionalId),
      };
    } catch (err) {
      return rejectWithValue({ institutionalId, ...toRejection(err) });
    }
  },
);

export const createEnrollment = writeEnrollment(
  "students/createEnrollment",
  ({ institutionalId, departmentCode, academicYear, className }) =>
    api.postText(
      "/studentenrollment",
      { departmentCode, academicYear, className },
      { institutionalId },
    ),
);
export const changeEnrollmentStatus = writeEnrollment(
  "students/changeEnrollmentStatus",
  ({ institutionalId, academicYear, currentStatus, status }) =>
    api.patchText(
      "/studentenrollment/status",
      { academicYear, currentStatus, status },
      { institutionalId },
    ),
);

const EMPTY = [];

const studentsSlice = createSlice({
  name: "students",
  initialState: {
    list: [],
    status: "idle",
    error: null,
    enrollments: {},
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
      if (!state.enrollments[id])
        state.enrollments[id] = { list: [], status: "idle" };
      return state.enrollments[id];
    };
    const setEnrollments = (state, action) => {
      const e = entry(state, action.payload.institutionalId);
      e.list = action.payload.list;
      e.status = "succeeded";
    };
    builder
      .addCase(fetchStudents.pending, (state) => {
        if (state.list.length === 0) state.status = "loading";
        state.error = null;
      })
      .addCase(fetchStudents.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.list = action.payload;
      })
      .addCase(fetchStudents.rejected, (state, action) => {
        if (state.list.length === 0) state.status = "failed";
        state.error = action.payload?.errorType || "default";
      })
      .addCase(createStudent.fulfilled, applyList)
      .addCase(updateStudent.fulfilled, applyList)
      .addCase(changeStudentStatus.fulfilled, applyList)
      .addCase(fetchStudentEnrollments.pending, (state, action) => {
        entry(state, action.meta.arg).status = "loading";
      })
      .addCase(fetchStudentEnrollments.fulfilled, setEnrollments)
      .addCase(fetchStudentEnrollments.rejected, (state, action) => {
        entry(
          state,
          action.payload?.institutionalId || action.meta.arg,
        ).status = "failed";
      })
      .addCase(createEnrollment.fulfilled, setEnrollments)
      .addCase(changeEnrollmentStatus.fulfilled, setEnrollments);
  },
});

export const { clearError } = studentsSlice.actions;
export const selectStudentsList = (state) => state.students.list;
export const selectStudentsStatus = (state) => state.students.status;
export const selectStudentsError = (state) => state.students.error;
export const selectStudentEnrollments = (institutionalId) => (state) =>
  state.students.enrollments[institutionalId]?.list || EMPTY;
export const selectStudentEnrollmentsStatus = (institutionalId) => (state) =>
  state.students.enrollments[institutionalId]?.status || "idle";
export default studentsSlice.reducer;
