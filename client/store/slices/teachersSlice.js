import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { api } from "../../services/api";
const MOCK_TEACHERS = [
  {
    teacherId: "t_001",
    institutionId: "inst_001",
    userId: "u_005",
    institutionalId: "TCH-001",
    name: "Ahmad Raza",
    dateOfBirth: "1985-04-12",
    contactInformation: {
      phone: "+92 300 7777777",
      email: "ahmad@ashcroft.edu",
      address: "House 5, Garden Town, Lahore",
    },
    qualification: ["MSc Physics", "BEd"],
    specialization: "Physics",
    joiningDate: "2018-08-01",
    status: "active",
    createdAt: "2024-08-01T08:00:00.000Z",
  },
  {
    teacherId: "t_002",
    institutionId: "inst_001",
    userId: "u_006",
    institutionalId: "TCH-002",
    name: "Sana Malik",
    dateOfBirth: "1990-09-25",
    contactInformation: {
      phone: "+92 300 8888888",
      email: "sana@ashcroft.edu",
      address: "Flat 2A, Gulberg, Lahore",
    },
    qualification: ["MSc Mathematics"],
    specialization: "Mathematics",
    joiningDate: "2020-08-01",
    status: "active",
    createdAt: "2024-08-01T08:00:00.000Z",
  },
  {
    teacherId: "t_003",
    institutionId: "inst_001",
    userId: "u_007",
    institutionalId: "TCH-003",
    name: "Bilal Chaudhry",
    dateOfBirth: "1988-01-30",
    contactInformation: {
      phone: "+92 300 9999999",
      email: "bilal@ashcroft.edu",
      address: "Block D, Model Town, Lahore",
    },
    qualification: ["MA English", "BEd"],
    specialization: "English Literature",
    joiningDate: "2019-08-01",
    status: "inactive",
    createdAt: "2024-08-01T08:00:00.000Z",
  },
];
const MOCK_ASSIGNMENTS = [
  {
    teacherAssignmentId: "ta_001",
    teacherId: "t_001",
    classId: "c_001",
    className: "Grade 11-A",
    subjectId: "s_001",
    subjectName: "Physics",
    academicYearId: "ay_003",
    academicYearLabel: "2025–26",
    status: "active",
  },
  {
    teacherAssignmentId: "ta_002",
    teacherId: "t_001",
    classId: "c_002",
    className: "Grade 11-B",
    subjectId: "s_001",
    subjectName: "Physics",
    academicYearId: "ay_003",
    academicYearLabel: "2025–26",
    status: "active",
  },
  {
    teacherAssignmentId: "ta_003",
    teacherId: "t_002",
    classId: "c_004",
    className: "Grade 10-A",
    subjectId: "s_002",
    subjectName: "Mathematics",
    academicYearId: "ay_003",
    academicYearLabel: "2025–26",
    status: "active",
  },
  {
    teacherAssignmentId: "ta_004",
    teacherId: "t_002",
    classId: "c_001",
    className: "Grade 11-A",
    subjectId: "s_002",
    subjectName: "Mathematics",
    academicYearId: "ay_003",
    academicYearLabel: "2025–26",
    status: "active",
  },
  {
    teacherAssignmentId: "ta_005",
    teacherId: "t_003",
    classId: "c_006",
    className: "Grade 9-A",
    subjectId: "s_003",
    subjectName: "English",
    academicYearId: "ay_002",
    academicYearLabel: "2024–25",
    status: "inactive",
  },
];
const MOCK_MODE = true;
let mockTeachers = [...MOCK_TEACHERS];
let mockAssignments = [...MOCK_ASSIGNMENTS];
export const fetchTeachers = createAsyncThunk(
  "teachers/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      if (MOCK_MODE)
        return await new Promise((res) =>
          setTimeout(() => res([...mockTeachers]), 500),
        );
      return await api.get("/teachers");
    } catch (err) {
      return rejectWithValue({
        errorType: err.errorType || "default",
        message: err.message,
      });
    }
  },
);
export const fetchTeacherAssignments = createAsyncThunk(
  "teachers/fetchAssignments",
  async (teacherId, { rejectWithValue }) => {
    try {
      if (MOCK_MODE) {
        const assignments = mockAssignments.filter(
          (a) => a.teacherId === teacherId,
        );
        return await new Promise((res) =>
          setTimeout(() => res({ teacherId, assignments }), 400),
        );
      }
      const assignments = await api.get(`/teachers/${teacherId}/assignments`);
      return { teacherId, assignments };
    } catch (err) {
      return rejectWithValue({
        errorType: err.errorType || "default",
        message: err.message,
      });
    }
  },
);
export const createTeacher = createAsyncThunk(
  "teachers/create",
  async (payload, { rejectWithValue }) => {
    try {
      if (MOCK_MODE) {
        const teacher = {
          teacherId: `t_${Date.now()}`,
          institutionId: "inst_001",
          userId: null,
          institutionalId: payload.institutionalId,
          name: payload.name,
          dateOfBirth: payload.dateOfBirth,
          contactInformation: payload.contactInformation,
          qualification: payload.qualification || [],
          specialization: payload.specialization,
          joiningDate: payload.joiningDate,
          status: "active",
          createdAt: new Date().toISOString(),
        };
        mockTeachers = [teacher, ...mockTeachers];
        return await new Promise((res) => setTimeout(() => res(teacher), 500));
      }
      return await api.post("/teachers", payload);
    } catch (err) {
      return rejectWithValue({
        errorType: err.errorType || "default",
        message: err.message,
      });
    }
  },
);
export const updateTeacher = createAsyncThunk(
  "teachers/update",
  async ({ teacherId, ...payload }, { rejectWithValue }) => {
    try {
      if (MOCK_MODE) {
        mockTeachers = mockTeachers.map((t) =>
          t.teacherId === teacherId ? { ...t, ...payload } : t,
        );
        return await new Promise((res) =>
          setTimeout(
            () => res(mockTeachers.find((t) => t.teacherId === teacherId)),
            500,
          ),
        );
      }
      return await api.patch(`/teachers/${teacherId}`, payload);
    } catch (err) {
      return rejectWithValue({
        errorType: err.errorType || "default",
        message: err.message,
      });
    }
  },
);
export const changeTeacherStatus = createAsyncThunk(
  "teachers/changeStatus",
  async ({ teacherId, status }, { rejectWithValue }) => {
    try {
      if (MOCK_MODE) {
        mockTeachers = mockTeachers.map((t) =>
          t.teacherId === teacherId ? { ...t, status } : t,
        );
        return await new Promise((res) =>
          setTimeout(
            () => res(mockTeachers.find((t) => t.teacherId === teacherId)),
            500,
          ),
        );
      }
      return await api.patch(`/teachers/${teacherId}/status`, { status });
    } catch (err) {
      return rejectWithValue({
        errorType: err.errorType || "default",
        message: err.message,
      });
    }
  },
);
export const createAssignment = createAsyncThunk(
  "teachers/createAssignment",
  async (
    {
      teacherId,
      classId,
      subjectId,
      academicYearId,
      className,
      subjectName,
      academicYearLabel,
    },
    { rejectWithValue },
  ) => {
    try {
      if (MOCK_MODE) {
        const assignment = {
          teacherAssignmentId: `ta_${Date.now()}`,
          teacherId,
          classId,
          className,
          subjectId,
          subjectName,
          academicYearId,
          academicYearLabel,
          status: "active",
        };
        mockAssignments = [...mockAssignments, assignment];
        return await new Promise((res) =>
          setTimeout(() => res({ teacherId, assignment }), 500),
        );
      }
      const assignment = await api.post(`/teachers/${teacherId}/assignments`, {
        classId,
        subjectId,
        academicYearId,
      });
      return { teacherId, assignment };
    } catch (err) {
      return rejectWithValue({
        errorType: err.errorType || "default",
        message: err.message,
      });
    }
  },
);
export const changeAssignmentStatus = createAsyncThunk(
  "teachers/changeAssignmentStatus",
  async ({ teacherId, teacherAssignmentId, status }, { rejectWithValue }) => {
    try {
      if (MOCK_MODE) {
        mockAssignments = mockAssignments.map((a) =>
          a.teacherAssignmentId === teacherAssignmentId ? { ...a, status } : a,
        );
        return await new Promise((res) =>
          setTimeout(
            () =>
              res({
                teacherId,
                assignment: mockAssignments.find(
                  (a) => a.teacherAssignmentId === teacherAssignmentId,
                ),
              }),
            500,
          ),
        );
      }
      const assignment = await api.patch(
        `/teachers/${teacherId}/assignments/${teacherAssignmentId}/status`,
        { status },
      );
      return { teacherId, assignment };
    } catch (err) {
      return rejectWithValue({
        errorType: err.errorType || "default",
        message: err.message,
      });
    }
  },
);
const teachersSlice = createSlice({
  name: "teachers",
  initialState: {
    list: [],
    assignments: {},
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
      .addCase(fetchTeachers.pending, pending)
      .addCase(fetchTeachers.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.list = action.payload;
      })
      .addCase(fetchTeachers.rejected, rejected)
      .addCase(fetchTeacherAssignments.fulfilled, (state, action) => {
        const { teacherId, assignments } = action.payload;
        state.assignments[teacherId] = assignments;
      })
      .addCase(createTeacher.pending, pending)
      .addCase(createTeacher.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.list = [action.payload, ...state.list];
      })
      .addCase(createTeacher.rejected, rejected)
      .addCase(updateTeacher.pending, pending)
      .addCase(updateTeacher.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.list = state.list.map((t) =>
          t.teacherId === action.payload.teacherId ? action.payload : t,
        );
      })
      .addCase(updateTeacher.rejected, rejected)
      .addCase(changeTeacherStatus.pending, pending)
      .addCase(changeTeacherStatus.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.list = state.list.map((t) =>
          t.teacherId === action.payload.teacherId ? action.payload : t,
        );
      })
      .addCase(changeTeacherStatus.rejected, rejected)
      .addCase(createAssignment.fulfilled, (state, action) => {
        const { teacherId, assignment } = action.payload;
        if (!state.assignments[teacherId]) state.assignments[teacherId] = [];
        state.assignments[teacherId] = [
          ...state.assignments[teacherId],
          assignment,
        ];
      })
      .addCase(changeAssignmentStatus.fulfilled, (state, action) => {
        const { teacherId, assignment } = action.payload;
        if (state.assignments[teacherId]) {
          state.assignments[teacherId] = state.assignments[teacherId].map(
            (a) =>
              a.teacherAssignmentId === assignment.teacherAssignmentId
                ? assignment
                : a,
          );
        }
      });
  },
});
export const { clearError } = teachersSlice.actions;
export const selectTeachersList = (state) => state.teachers.list;
export const selectTeachersStatus = (state) => state.teachers.status;
export const selectTeachersError = (state) => state.teachers.error;
export const selectTeacherAssignments = (teacherId) => (state) =>
  state.teachers.assignments[teacherId] || [];
export default teachersSlice.reducer;
