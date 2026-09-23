import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { api } from "../../services/api";
const MOCK_DEPARTMENTS = [
  {
    departmentId: "d_001",
    institutionId: "inst_001",
    departmentCode: "CS",
    name: "Computer Science",
    hodUserId: "u_004",
    hodName: "Zara Ahmed",
    status: "active",
    createdAt: "2024-08-01T08:00:00.000Z",
  },
  {
    departmentId: "d_002",
    institutionId: "inst_001",
    departmentCode: "MATH",
    name: "Mathematics",
    hodUserId: null,
    hodName: null,
    status: "active",
    createdAt: "2024-08-01T08:00:00.000Z",
  },
  {
    departmentId: "d_003",
    institutionId: "inst_001",
    departmentCode: "ENG",
    name: "English",
    hodUserId: "u_004",
    hodName: "Zara Ahmed",
    status: "active",
    createdAt: "2024-08-01T08:00:00.000Z",
  },
  {
    departmentId: "d_004",
    institutionId: "inst_001",
    departmentCode: "PHY",
    name: "Physics",
    hodUserId: null,
    hodName: null,
    status: "inactive",
    createdAt: "2024-09-01T08:00:00.000Z",
  },
  {
    departmentId: "d_005",
    institutionId: "inst_001",
    departmentCode: "BIO",
    name: "Biology",
    hodUserId: null,
    hodName: null,
    status: "active",
    createdAt: "2024-09-01T08:00:00.000Z",
  },
];
const MOCK_HOD_USERS = [
  {
    userId: "u_004",
    institutionalId: "HOD-001",
    email: "hod.cs@ashcroft.edu",
    name: "Zara Ahmed",
  },
  {
    userId: "u_009",
    institutionalId: "HOD-002",
    email: "hod.math@ashcroft.edu",
    name: "Bilal Chaudhry",
  },
];
const MOCK_MODE = true;
let mockDepartments = [...MOCK_DEPARTMENTS];
export const fetchDepartments = createAsyncThunk(
  "departments/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      if (MOCK_MODE)
        return await new Promise((res) =>
          setTimeout(() => res([...mockDepartments]), 500),
        );
      return await api.get("/departments");
    } catch (err) {
      return rejectWithValue({
        errorType: err.errorType || "default",
        message: err.message,
      });
    }
  },
);
export const fetchHodUsers = createAsyncThunk(
  "departments/fetchHodUsers",
  async (_, { rejectWithValue }) => {
    try {
      if (MOCK_MODE)
        return await new Promise((res) =>
          setTimeout(() => res(MOCK_HOD_USERS), 300),
        );
      return await api.get("/users?role=hod");
    } catch (err) {
      return rejectWithValue({
        errorType: err.errorType || "default",
        message: err.message,
      });
    }
  },
);
export const createDepartment = createAsyncThunk(
  "departments/create",
  async (payload, { rejectWithValue }) => {
    try {
      if (MOCK_MODE) {
        const dept = {
          departmentId: `d_${Date.now()}`,
          institutionId: "inst_001",
          departmentCode: payload.departmentCode,
          name: payload.name,
          hodUserId: null,
          hodName: null,
          status: "active",
          createdAt: new Date().toISOString(),
        };
        mockDepartments = [dept, ...mockDepartments];
        return await new Promise((res) => setTimeout(() => res(dept), 500));
      }
      return await api.post("/departments", payload);
    } catch (err) {
      return rejectWithValue({
        errorType: err.errorType || "default",
        message: err.message,
      });
    }
  },
);
export const updateDepartment = createAsyncThunk(
  "departments/update",
  async ({ departmentId, ...payload }, { rejectWithValue }) => {
    try {
      if (MOCK_MODE) {
        mockDepartments = mockDepartments.map((d) =>
          d.departmentId === departmentId ? { ...d, ...payload } : d,
        );
        return await new Promise((res) =>
          setTimeout(
            () =>
              res(mockDepartments.find((d) => d.departmentId === departmentId)),
            500,
          ),
        );
      }
      return await api.patch(`/departments/${departmentId}`, payload);
    } catch (err) {
      return rejectWithValue({
        errorType: err.errorType || "default",
        message: err.message,
      });
    }
  },
);
export const changeDepartmentStatus = createAsyncThunk(
  "departments/changeStatus",
  async ({ departmentId, status }, { rejectWithValue }) => {
    try {
      if (MOCK_MODE) {
        mockDepartments = mockDepartments.map((d) =>
          d.departmentId === departmentId ? { ...d, status } : d,
        );
        return await new Promise((res) =>
          setTimeout(
            () =>
              res(mockDepartments.find((d) => d.departmentId === departmentId)),
            500,
          ),
        );
      }
      return await api.patch(`/departments/${departmentId}/status`, { status });
    } catch (err) {
      return rejectWithValue({
        errorType: err.errorType || "default",
        message: err.message,
      });
    }
  },
);
export const assignHod = createAsyncThunk(
  "departments/assignHod",
  async ({ departmentId, hodUserId }, { rejectWithValue }) => {
    try {
      if (MOCK_MODE) {
        const hod = MOCK_HOD_USERS.find((u) => u.userId === hodUserId);
        mockDepartments = mockDepartments.map((d) =>
          d.departmentId === departmentId
            ? { ...d, hodUserId: hod.userId, hodName: hod.name }
            : d,
        );
        return await new Promise((res) =>
          setTimeout(
            () =>
              res(mockDepartments.find((d) => d.departmentId === departmentId)),
            500,
          ),
        );
      }
      return await api.post(`/departments/${departmentId}/hod`, { hodUserId });
    } catch (err) {
      return rejectWithValue({
        errorType: err.errorType || "default",
        message: err.message,
      });
    }
  },
);
export const changeHod = createAsyncThunk(
  "departments/changeHod",
  async ({ departmentId, hodUserId }, { rejectWithValue }) => {
    try {
      if (MOCK_MODE) {
        const hod = MOCK_HOD_USERS.find((u) => u.userId === hodUserId);
        mockDepartments = mockDepartments.map((d) =>
          d.departmentId === departmentId
            ? { ...d, hodUserId: hod.userId, hodName: hod.name }
            : d,
        );
        return await new Promise((res) =>
          setTimeout(
            () =>
              res(mockDepartments.find((d) => d.departmentId === departmentId)),
            500,
          ),
        );
      }
      return await api.patch(`/departments/${departmentId}/hod`, { hodUserId });
    } catch (err) {
      return rejectWithValue({
        errorType: err.errorType || "default",
        message: err.message,
      });
    }
  },
);
export const removeHod = createAsyncThunk(
  "departments/removeHod",
  async ({ departmentId }, { rejectWithValue }) => {
    try {
      if (MOCK_MODE) {
        mockDepartments = mockDepartments.map((d) =>
          d.departmentId === departmentId
            ? { ...d, hodUserId: null, hodName: null }
            : d,
        );
        return await new Promise((res) =>
          setTimeout(
            () =>
              res(mockDepartments.find((d) => d.departmentId === departmentId)),
            500,
          ),
        );
      }
      return await api.delete(`/departments/${departmentId}/hod`);
    } catch (err) {
      return rejectWithValue({
        errorType: err.errorType || "default",
        message: err.message,
      });
    }
  },
);
const departmentsSlice = createSlice({
  name: "departments",
  initialState: {
    list: [],
    hodUsers: [],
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
      state.list = state.list.map((d) =>
        d.departmentId === action.payload.departmentId ? action.payload : d,
      );
    };
    builder
      .addCase(fetchDepartments.pending, pending)
      .addCase(fetchDepartments.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.list = action.payload;
      })
      .addCase(fetchDepartments.rejected, rejected)

      .addCase(fetchHodUsers.fulfilled, (state, action) => {
        state.hodUsers = action.payload;
      })

      .addCase(createDepartment.pending, pending)
      .addCase(createDepartment.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.list = [action.payload, ...state.list];
      })
      .addCase(createDepartment.rejected, rejected)
      .addCase(updateDepartment.pending, pending)
      .addCase(updateDepartment.fulfilled, updateOne)
      .addCase(updateDepartment.rejected, rejected)
      .addCase(changeDepartmentStatus.pending, pending)
      .addCase(changeDepartmentStatus.fulfilled, updateOne)
      .addCase(changeDepartmentStatus.rejected, rejected)
      .addCase(assignHod.pending, pending)
      .addCase(assignHod.fulfilled, updateOne)
      .addCase(assignHod.rejected, rejected)
      .addCase(changeHod.pending, pending)
      .addCase(changeHod.fulfilled, updateOne)
      .addCase(changeHod.rejected, rejected)
      .addCase(removeHod.pending, pending)
      .addCase(removeHod.fulfilled, updateOne)
      .addCase(removeHod.rejected, rejected);
  },
});
export const { clearError } = departmentsSlice.actions;
export const selectDepartmentsList = (state) => state.departments.list;
export const selectHodUsers = (state) => state.departments.hodUsers;
export const selectDepartmentsStatus = (state) => state.departments.status;
export const selectDepartmentsError = (state) => state.departments.error;
export default departmentsSlice.reducer;
