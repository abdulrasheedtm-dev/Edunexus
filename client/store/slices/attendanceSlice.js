import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { api } from "../../services/api";
const MOCK_CLASS_STUDENTS = {
  c_001: [
    { studentId: "st_001", name: "Zara Ahmed", institutionalId: "STU-001" },
    { studentId: "st_002", name: "Yusuf Rahman", institutionalId: "STU-002" },
  ],
  c_002: [
    { studentId: "st_002", name: "Yusuf Rahman", institutionalId: "STU-002" },
    { studentId: "st_003", name: "Layla Farooqi", institutionalId: "STU-003" },
  ],
  c_004: [
    { studentId: "st_005", name: "Fatima Noor", institutionalId: "STU-005" },
  ],
};
let mockAttendance = [
  {
    attendanceId: "att_001",
    studentId: "st_001",
    classId: "c_001",
    subjectId: "s_001",
    subjectCode: "PHY",
    academicYearId: "ay_003",
    attendanceDate: new Date().toISOString().split("T")[0],
    status: "present",
    markedBy: "t_001",
  },
  {
    attendanceId: "att_002",
    studentId: "st_002",
    classId: "c_001",
    subjectId: "s_001",
    subjectCode: "PHY",
    academicYearId: "ay_003",
    attendanceDate: new Date().toISOString().split("T")[0],
    status: "absent",
    markedBy: "t_001",
  },
  {
    attendanceId: "att_003",
    studentId: "st_002",
    classId: "c_002",
    subjectId: "s_001",
    subjectCode: "PHY",
    academicYearId: "ay_003",
    attendanceDate: new Date().toISOString().split("T")[0],
    status: "present",
    markedBy: "t_001",
  },
  {
    attendanceId: "att_004",
    studentId: "st_003",
    classId: "c_002",
    subjectId: "s_001",
    subjectCode: "PHY",
    academicYearId: "ay_003",
    attendanceDate: new Date().toISOString().split("T")[0],
    status: "late",
    markedBy: "t_001",
  },
];
const MOCK_MODE = true;
export const fetchClassStudents = createAsyncThunk(
  "attendance/fetchClassStudents",
  async ({ classId }, { rejectWithValue }) => {
    try {
      if (MOCK_MODE) {
        const students = MOCK_CLASS_STUDENTS[classId] || [];
        return await new Promise((res) =>
          setTimeout(() => res({ classId, students }), 400),
        );
      }
      const students = await api.get(`/classes/${classId}/students`);
      return { classId, students };
    } catch (err) {
      return rejectWithValue({
        errorType: err.errorType || "default",
        message: err.message,
      });
    }
  },
);
export const fetchAttendance = createAsyncThunk(
  "attendance/fetchAttendance",
  async (
    { classId, subjectId, subjectCode, academicYearId, date },
    { rejectWithValue },
  ) => {
    try {
      if (MOCK_MODE) {
        const records = mockAttendance.filter(
          (a) =>
            a.classId === classId &&
            a.subjectId === subjectId &&
            a.academicYearId === academicYearId &&
            a.attendanceDate === date,
        );
        return await new Promise((res) =>
          setTimeout(
            () => res({ classId, subjectId, academicYearId, date, records }),
            400,
          ),
        );
      }
      const records = await api.get(
        `/attendance?classId=${classId}&subjectCode=${subjectCode}&academicYearId=${academicYearId}&date=${date}`,
      );
      return { classId, subjectId, academicYearId, date, records };
    } catch (err) {
      return rejectWithValue({
        errorType: err.errorType || "default",
        message: err.message,
      });
    }
  },
);
export const markAttendance = createAsyncThunk(
  "attendance/mark",
  async (
    {
      studentId,
      classId,
      subjectId,
      subjectCode,
      academicYearId,
      date,
      status,
    },
    { rejectWithValue },
  ) => {
    try {
      if (MOCK_MODE) {
        const existing = mockAttendance.find(
          (a) =>
            a.studentId === studentId &&
            a.classId === classId &&
            a.subjectId === subjectId &&
            a.academicYearId === academicYearId &&
            a.attendanceDate === date,
        );
        if (existing) {
          mockAttendance = mockAttendance.map((a) =>
            a.attendanceId === existing.attendanceId ? { ...a, status } : a,
          );
          return await new Promise((res) =>
            setTimeout(() => res({ ...existing, status }), 300),
          );
        } else {
          const record = {
            attendanceId: `att_${Date.now()}_${studentId}`,
            studentId,
            classId,
            subjectId,
            subjectCode,
            academicYearId,
            attendanceDate: date,
            status,
            markedBy: "t_001",
          };
          mockAttendance = [...mockAttendance, record];
          return await new Promise((res) => setTimeout(() => res(record), 300));
        }
      }
      return await api.post("/attendance", {
        studentId,
        classId,
        subjectId,
        subjectCode,
        academicYearId,
        date,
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
const attendanceSlice = createSlice({
  name: "attendance",
  initialState: {
    classStudents: {},
    records: {},
    status: "idle",
    markingStatus: "idle",
    error: null,
  },
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    resetMarkingStatus: (state) => {
      state.markingStatus = "idle";
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchClassStudents.fulfilled, (state, action) => {
        const { classId, students } = action.payload;
        state.classStudents[classId] = students;
      })
      .addCase(fetchAttendance.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchAttendance.fulfilled, (state, action) => {
        const { classId, subjectId, date, records } = action.payload;
        const key = `${classId}_${subjectId}_${date}`;
        state.status = "succeeded";
        state.records[key] = records;
      })
      .addCase(fetchAttendance.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload?.errorType || "default";
      })
      .addCase(markAttendance.pending, (state) => {
        state.markingStatus = "loading";
      })
      .addCase(markAttendance.fulfilled, (state, action) => {
        state.markingStatus = "succeeded";
        const r = action.payload;
        const key = `${r.classId}_${r.subjectId}_${r.attendanceDate}`;
        if (!state.records[key]) state.records[key] = [];
        const idx = state.records[key].findIndex(
          (a) => a.studentId === r.studentId,
        );
        if (idx !== -1) {
          state.records[key][idx] = r;
        } else {
          state.records[key] = [...state.records[key], r];
        }
      })
      .addCase(markAttendance.rejected, (state, action) => {
        state.markingStatus = "failed";
        state.error = action.payload?.errorType || "default";
      });
  },
});
export const { clearError, resetMarkingStatus } = attendanceSlice.actions;
export const selectClassStudents = (classId) => (state) =>
  state.attendance.classStudents[classId] || [];
export const selectAttendanceRecords = (classId, subjectId, date) => (state) =>
  state.attendance.records[`${classId}_${subjectId}_${date}`] || [];
export const selectAttendanceStatus = (state) => state.attendance.status;
export const selectMarkingStatus = (state) => state.attendance.markingStatus;
export const selectAttendanceError = (state) => state.attendance.error;

export default attendanceSlice.reducer;
