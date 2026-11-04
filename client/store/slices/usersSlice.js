import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { api } from "../../services/api";
import { fetchAll } from "../../services/lookups";
import { toRejection } from "../../services/errorType";

async function loadUsers() {
  const rows = await fetchAll("/user", {}, (r) => ({
    rows: r?.data || [],
    pagination: r?.pagination,
  }));
  return rows.map((u) => ({
    institutionalId: u.institutionalId,
    name: u.name,
    email: u.email,
    role: u.role,
    status: u.status,
  }));
}

async function loadUsersSafe() {
  try {
    return await loadUsers();
  } catch {
    return null;
  }
}

export const fetchUsers = createAsyncThunk(
  "users/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      return await loadUsers();
    } catch (err) {
      return rejectWithValue(toRejection(err));
    }
  },
);

export const createUser = createAsyncThunk(
  "users/create",
  async ({ name, email, password, role }, { rejectWithValue }) => {
    try {
      const res = await api.post("/user", { name, email, password, role });
      return {
        createdUser: res?.createdUser || null,
        list: await loadUsersSafe(),
      };
    } catch (err) {
      return rejectWithValue(toRejection(err));
    }
  },
);

export const changeUserStatus = createAsyncThunk(
  "users/changeStatus",
  async ({ institutionalId, status }, { rejectWithValue }) => {
    try {
      await api.patchText("/user/status", { institutionalId, status });
      return await loadUsersSafe();
    } catch (err) {
      return rejectWithValue(toRejection(err));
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
    const applyList = (state, list) => {
      if (list) {
        state.list = list;
        state.status = "succeeded";
      } else {
        state.status = "idle";
      }
    };
    builder
      .addCase(fetchUsers.pending, (state) => {
        if (state.list.length === 0) state.status = "loading";
        state.error = null;
      })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.list = action.payload;
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        if (state.list.length === 0) state.status = "failed";
        state.error = action.payload?.errorType || "default";
      })
      .addCase(createUser.fulfilled, (state, action) =>
        applyList(state, action.payload.list),
      )
      .addCase(changeUserStatus.fulfilled, (state, action) =>
        applyList(state, action.payload),
      );
  },
});

export const { clearError } = usersSlice.actions;
export const selectUsersList = (state) => state.users.list;
export const selectUsersStatus = (state) => state.users.status;
export const selectUsersError = (state) => state.users.error;
export default usersSlice.reducer;
