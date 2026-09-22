import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { api } from "../../services/api";
const MOCK_USERS = [
  {
    userId: "u_001",
    institutionalId: "OWN-001",
    email: "owner@ashcroft.edu",
    role: "owner",
    status: "active",
    mustChangePassword: false,
    createdAt: "2024-08-01T08:00:00.000Z",
  },
  {
    userId: "u_002",
    institutionalId: "PRI-001",
    email: "principal@ashcroft.edu",
    role: "principal",
    status: "active",
    mustChangePassword: false,
    createdAt: "2024-08-01T08:00:00.000Z",
  },
  {
    userId: "u_003",
    institutionalId: "ADM-001",
    email: "admin@ashcroft.edu",
    role: "admin",
    status: "active",
    mustChangePassword: false,
    createdAt: "2024-08-01T08:00:00.000Z",
  },
  {
    userId: "u_004",
    institutionalId: "HOD-001",
    email: "hod.cs@ashcroft.edu",
    role: "hod",
    status: "active",
    mustChangePassword: false,
    createdAt: "2024-09-01T08:00:00.000Z",
  },
  {
    userId: "u_005",
    institutionalId: "TCH-001",
    email: "teacher1@ashcroft.edu",
    role: "teacher",
    status: "active",
    mustChangePassword: false,
    createdAt: "2024-09-01T08:00:00.000Z",
  },
  {
    userId: "u_006",
    institutionalId: "TCH-002",
    email: "teacher2@ashcroft.edu",
    role: "teacher",
    status: "active",
    mustChangePassword: true,
    createdAt: "2025-01-10T08:00:00.000Z",
  },
  {
    userId: "u_007",
    institutionalId: "TCH-003",
    email: "teacher3@ashcroft.edu",
    role: "teacher",
    status: "inactive",
    mustChangePassword: false,
    createdAt: "2025-01-10T08:00:00.000Z",
  },
  {
    userId: "u_008",
    institutionalId: "ACC-001",
    email: "accountant@ashcroft.edu",
    role: "accountant",
    status: "active",
    mustChangePassword: false,
    createdAt: "2024-09-01T08:00:00.000Z",
  },
];

const MOCK_MODE = true;
let mockUsers = [...MOCK_USERS];
export const fetchUsers = createAsyncThunk(
  "users/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      if (MOCK_MODE)
        return await new Promise((res) =>
          setTimeout(() => res([...mockUsers]), 500),
        );
      return await api.get("/users");
    } catch (err) {
      return rejectWithValue({
        errorType: err.errorType || "default",
        message: err.message,
      });
    }
  },
);
export const createUser = createAsyncThunk(
  "users/create",
  async (payload, { rejectWithValue }) => {
    try {
      if (MOCK_MODE) {
        const newUser = {
          userId: `u_${Date.now()}`,
          institutionalId: payload.institutionalId,
          email: payload.email,
          role: payload.role,
          status: "active",
          mustChangePassword: true, // new users always get temp password
          createdAt: new Date().toISOString(),
        };
        mockUsers = [newUser, ...mockUsers];
        return await new Promise((res) => setTimeout(() => res(newUser), 500));
      }
      return await api.post("/users", payload);
    } catch (err) {
      return rejectWithValue({
        errorType: err.errorType || "default",
        message: err.message,
      });
    }
  },
);
export const changeUserRole = createAsyncThunk(
  "users/changeRole",
  async ({ userId, role }, { rejectWithValue }) => {
    try {
      if (MOCK_MODE) {
        mockUsers = mockUsers.map((u) =>
          u.userId === userId ? { ...u, role } : u,
        );
        return await new Promise((res) =>
          setTimeout(
            () => res(mockUsers.find((u) => u.userId === userId)),
            500,
          ),
        );
      }
      return await api.patch(`/users/${userId}/role`, { role });
    } catch (err) {
      return rejectWithValue({
        errorType: err.errorType || "default",
        message: err.message,
      });
    }
  },
);
export const changeUserStatus = createAsyncThunk(
  "users/changeStatus",
  async ({ userId, status }, { rejectWithValue }) => {
    try {
      if (MOCK_MODE) {
        mockUsers = mockUsers.map((u) =>
          u.userId === userId ? { ...u, status } : u,
        );
        return await new Promise((res) =>
          setTimeout(
            () => res(mockUsers.find((u) => u.userId === userId)),
            500,
          ),
        );
      }
      return await api.patch(`/users/${userId}/status`, { status });
    } catch (err) {
      return rejectWithValue({
        errorType: err.errorType || "default",
        message: err.message,
      });
    }
  },
);
const usersSlice = createSlice({
  name: "users",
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
    builder
      .addCase(fetchUsers.pending, pending)
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.list = action.payload;
      })
      .addCase(fetchUsers.rejected, rejected)
      .addCase(createUser.pending, pending)
      .addCase(createUser.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.list = [action.payload, ...state.list];
      })
      .addCase(createUser.rejected, rejected)
      .addCase(changeUserRole.pending, pending)
      .addCase(changeUserRole.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.list = state.list.map((u) =>
          u.userId === action.payload.userId ? action.payload : u,
        );
      })
      .addCase(changeUserRole.rejected, rejected)
      .addCase(changeUserStatus.pending, pending)
      .addCase(changeUserStatus.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.list = state.list.map((u) =>
          u.userId === action.payload.userId ? action.payload : u,
        );
      })
      .addCase(changeUserStatus.rejected, rejected);
  },
});
export const { clearError } = usersSlice.actions;
export const selectUsersList = (state) => state.users.list;
export const selectUsersStatus = (state) => state.users.status;
export const selectUsersError = (state) => state.users.error;
export default usersSlice.reducer;
