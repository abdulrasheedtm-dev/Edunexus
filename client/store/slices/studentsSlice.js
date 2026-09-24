import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { api } from "../../services/api";
const MOCK_STUDENTS = [
  {
    studentId: "st_001",
    institutionId: "inst_001",
    institutionalId: "STU-001",
    name: "Zara Ahmed",
    dateOfBirth: "2008-03-15",
    contactInformation: {
      phone: "+92 300 1111111",
      email: "zara@example.com",
      address: "House 12, Street 4, Lahore",
    },
    status: "active",
    createdAt: "2024-08-01T08:00:00.000Z",
  },
  {
    studentId: "st_002",
    institutionId: "inst_001",
    institutionalId: "STU-002",
    name: "Yusuf Rahman",
    dateOfBirth: "2008-07-22",
    contactInformation: {
      phone: "+92 300 2222222",
      email: "yusuf@example.com",
      address: "Flat 3B, Model Town, Lahore",
    },
    status: "active",
    createdAt: "2024-08-01T08:00:00.000Z",
  },
  {
    studentId: "st_003",
    institutionId: "inst_001",
    institutionalId: "STU-003",
    name: "Layla Farooqi",
    dateOfBirth: "2007-11-08",
    contactInformation: {
      phone: "+92 300 3333333",
      email: "layla@example.com",
      address: "Block C, DHA, Lahore",
    },
    status: "active",
    createdAt: "2024-08-01T08:00:00.000Z",
  },
  {
    studentId: "st_004",
    institutionId: "inst_001",
    institutionalId: "STU-004",
    name: "Omar Siddiqui",
    dateOfBirth: "2007-05-30",
    contactInformation: {
      phone: "+92 300 4444444",
      email: "omar@example.com",
      address: "Street 9, Gulberg, Lahore",
    },
    status: "inactive",
    createdAt: "2024-08-01T08:00:00.000Z",
  },
  {
    studentId: "st_005",
    institutionId: "inst_001",
    institutionalId: "STU-005",
    name: "Fatima Noor",
    dateOfBirth: "2009-01-14",
    contactInformation: {
      phone: "+92 300 5555555",
      email: "fatima@example.com",
      address: "House 7, Johar Town, Lahore",
    },
    status: "active",
    createdAt: "2025-08-01T08:00:00.000Z",
  },
];
const MOCK_ENROLLMENTS = [
  {
    studentEnrollmentId: "e_001",
    studentId: "st_001",
    academicYearId: "ay_002",
    academicYearLabel: "2024–25",
    classId: "c_006",
    className: "Grade 9-A",
    status: "completed",
  },
  {
    studentEnrollmentId: "e_002",
    studentId: "st_001",
    academicYearId: "ay_003",
    academicYearLabel: "2025–26",
    classId: "c_001",
    className: "Grade 11-A",
    status: "active",
  },
  {
    studentEnrollmentId: "e_003",
    studentId: "st_002",
    academicYearId: "ay_003",
    academicYearLabel: "2025–26",
    classId: "c_002",
    className: "Grade 11-B",
    status: "active",
  },
  {
    studentEnrollmentId: "e_004",
    studentId: "st_003",
    academicYearId: "ay_003",
    academicYearLabel: "2025–26",
    classId: "c_002",
    className: "Grade 11-B",
    status: "active",
  },
  {
    studentEnrollmentId: "e_005",
    studentId: "st_004",
    academicYearId: "ay_002",
    academicYearLabel: "2024–25",
    classId: "c_006",
    className: "Grade 9-A",
    status: "withdrawn",
  },
  {
    studentEnrollmentId: "e_006",
    studentId: "st_005",
    academicYearId: "ay_003",
    academicYearLabel: "2025–26",
    classId: "c_004",
    className: "Grade 10-A",
    status: "active",
  },
];

const MOCK_MODE = true;
let mockStudents = [...MOCK_STUDENTS];
let mockEnrollments = [...MOCK_ENROLLMENTS];
export const fetchStudents = createAsyncThunk(
  "students/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      if (MOCK_MODE)
        return await new Promise((res) =>
          setTimeout(() => res([...mockStudents]), 500),
        );
      return await api.get("/students");
    } catch (err) {
      return rejectWithValue({
        errorType: err.errorType || "default",
        message: err.message,
      });
    }
  },
);
export const fetchStudentEnrollments = createAsyncThunk(
  "students/fetchEnrollments",
  async (studentId, { rejectWithValue }) => {
    try {
      if (MOCK_MODE) {
        const enrollments = mockEnrollments.filter(
          (e) => e.studentId === studentId,
        );
        return await new Promise((res) =>
          setTimeout(() => res({ studentId, enrollments }), 400),
        );
      }
      const enrollments = await api.get(`/students/${studentId}/enrollments`);
      return { studentId, enrollments };
    } catch (err) {
      return rejectWithValue({
        errorType: err.errorType || "default",
        message: err.message,
      });
    }
  },
);
export const createStudent = createAsyncThunk(
  "students/create",
  async (payload, { rejectWithValue }) => {
    try {
      if (MOCK_MODE) {
        const student = {
          studentId: `st_${Date.now()}`,
          institutionId: "inst_001",
          institutionalId: payload.institutionalId,
          name: payload.name,
          dateOfBirth: payload.dateOfBirth,
          contactInformation: payload.contactInformation,
          status: "active",
          createdAt: new Date().toISOString(),
        };
        mockStudents = [student, ...mockStudents];
        return await new Promise((res) => setTimeout(() => res(student), 500));
      }
      return await api.post("/students", payload);
    } catch (err) {
      return rejectWithValue({
        errorType: err.errorType || "default",
        message: err.message,
      });
    }
  },
);
export const updateStudent = createAsyncThunk(
  "students/update",
  async ({ studentId, ...payload }, { rejectWithValue }) => {
    try {
      if (MOCK_MODE) {
        mockStudents = mockStudents.map((s) =>
          s.studentId === studentId ? { ...s, ...payload } : s,
        );
        return await new Promise((res) =>
          setTimeout(
            () => res(mockStudents.find((s) => s.studentId === studentId)),
            500,
          ),
        );
      }
      return await api.patch(`/students/${studentId}`, payload);
    } catch (err) {
      return rejectWithValue({
        errorType: err.errorType || "default",
        message: err.message,
      });
    }
  },
);
export const changeStudentStatus = createAsyncThunk(
  "students/changeStatus",
  async ({ studentId, status }, { rejectWithValue }) => {
    try {
      if (MOCK_MODE) {
        mockStudents = mockStudents.map((s) =>
          s.studentId === studentId ? { ...s, status } : s,
        );
        return await new Promise((res) =>
          setTimeout(
            () => res(mockStudents.find((s) => s.studentId === studentId)),
            500,
          ),
        );
      }
      return await api.patch(`/students/${studentId}/status`, { status });
    } catch (err) {
      return rejectWithValue({
        errorType: err.errorType || "default",
        message: err.message,
      });
    }
  },
);
export const createEnrollment = createAsyncThunk(
  "students/createEnrollment",
  async (
    { studentId, academicYearId, classId, academicYearLabel, className },
    { rejectWithValue },
  ) => {
    try {
      if (MOCK_MODE) {
        const enrollment = {
          studentEnrollmentId: `e_${Date.now()}`,
          studentId,
          academicYearId,
          academicYearLabel,
          classId,
          className,
          status: "active",
        };
        mockEnrollments = [...mockEnrollments, enrollment];
        return await new Promise((res) =>
          setTimeout(() => res({ studentId, enrollment }), 500),
        );
      }
      const enrollment = await api.post(`/students/${studentId}/enrollments`, {
        academicYearId,
        classId,
      });
      return { studentId, enrollment };
    } catch (err) {
      return rejectWithValue({
        errorType: err.errorType || "default",
        message: err.message,
      });
    }
  },
);
export const changeEnrollmentStatus = createAsyncThunk(
  "students/changeEnrollmentStatus",
  async ({ studentId, studentEnrollmentId, status }, { rejectWithValue }) => {
    try {
      if (MOCK_MODE) {
        mockEnrollments = mockEnrollments.map((e) =>
          e.studentEnrollmentId === studentEnrollmentId ? { ...e, status } : e,
        );
        return await new Promise((res) =>
          setTimeout(
            () =>
              res({
                studentId,
                enrollment: mockEnrollments.find(
                  (e) => e.studentEnrollmentId === studentEnrollmentId,
                ),
              }),
            500,
          ),
        );
      }
      const enrollment = await api.patch(
        `/students/${studentId}/enrollments/${studentEnrollmentId}/status`,
        { status },
      );
      return { studentId, enrollment };
    } catch (err) {
      return rejectWithValue({
        errorType: err.errorType || "default",
        message: err.message,
      });
    }
  },
);
const studentsSlice = createSlice({
  name: "students",
  initialState: {
    list: [],
    enrollments: {},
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
    builder
      .addCase(fetchStudents.pending, pending)
      .addCase(fetchStudents.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.list = action.payload;
      })
      .addCase(fetchStudents.rejected, rejected)
      .addCase(fetchStudentEnrollments.fulfilled, (state, action) => {
        const { studentId, enrollments } = action.payload;
        state.enrollments[studentId] = enrollments;
      })
      .addCase(createStudent.pending, pending)
      .addCase(createStudent.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.list = [action.payload, ...state.list];
      })
      .addCase(createStudent.rejected, rejected)
      .addCase(updateStudent.pending, pending)
      .addCase(updateStudent.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.list = state.list.map((s) =>
          s.studentId === action.payload.studentId ? action.payload : s,
        );
      })
      .addCase(updateStudent.rejected, rejected)
      .addCase(changeStudentStatus.pending, pending)
      .addCase(changeStudentStatus.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.list = state.list.map((s) =>
          s.studentId === action.payload.studentId ? action.payload : s,
        );
      })
      .addCase(changeStudentStatus.rejected, rejected)
      .addCase(createEnrollment.fulfilled, (state, action) => {
        const { studentId, enrollment } = action.payload;
        if (!state.enrollments[studentId]) state.enrollments[studentId] = [];
        state.enrollments[studentId] = [
          ...state.enrollments[studentId],
          enrollment,
        ];
      })
      .addCase(changeEnrollmentStatus.fulfilled, (state, action) => {
        const { studentId, enrollment } = action.payload;
        if (state.enrollments[studentId]) {
          state.enrollments[studentId] = state.enrollments[studentId].map(
            (e) =>
              e.studentEnrollmentId === enrollment.studentEnrollmentId
                ? enrollment
                : e,
          );
        }
      });
  },
});

export const { clearError } = studentsSlice.actions;
export const selectStudentsList = (state) => state.students.list;
export const selectStudentsStatus = (state) => state.students.status;
export const selectStudentsError = (state) => state.students.error;
export const selectStudentEnrollments = (studentId) => (state) =>
  state.students.enrollments[studentId] || [];
export default studentsSlice.reducer;
