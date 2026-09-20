import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { api } from "../../services/api";
import { mockLogin } from "../../services/mockAuth";
const MOCK_MODE = true;
export const login = createAsyncThunk(
  "auth/login",
  async ({ email, password, instituteCode }, { rejectWithValue }) => {
    try {
      const data = MOCK_MODE
        ? await mockLogin({ email, password, instituteCode })
        : await api.post("/auth/login", { email, password, instituteCode });
      if (data.token) localStorage.setItem("edunexus_token", data.token);
      return data;
    } catch (err) {
      return rejectWithValue({
        errorType: err.errorType || "default",
        message: err.message || "An unexpected error occurred",
      });
    }
  },
);
export const changePassword = createAsyncThunk(
  "auth/changePassword",
  async ({ currentPassword, newPassword }, { rejectWithValue }) => {
    try {
      if (MOCK_MODE) {
        return await new Promise((resolve) =>
          setTimeout(() => resolve({ success: true }), 600),
        );
      }
      return await api.post("/auth/change-password", {
        currentPassword,
        newPassword,
      });
    } catch (err) {
      return rejectWithValue({
        errorType: err.errorType || "default",
        message: err.message || "An unexpected error occurred",
      });
    }
  },
);
export const logout = createAsyncThunk("auth/logout", async () => {
  localStorage.removeItem("edunexus_token");
});
const authSlice = createSlice({
  name: "auth",
  initialState: {
    user: null,
    role: null,
    permissions: [],
    institution: null,
    mustChangePassword: false,
    status: "idle",
    error: null,
  },
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        const { user, role, permissions, institution, mustChangePassword } =
          action.payload;
        state.status = "succeeded";
        state.user = user;
        state.role = role;
        state.permissions = permissions || [];
        state.institution = institution;
        state.mustChangePassword = mustChangePassword || false;
      })
      .addCase(login.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload?.errorType || "default";
      });
    builder
      .addCase(changePassword.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(changePassword.fulfilled, (state) => {
        state.status = "succeeded";
        state.mustChangePassword = false;
      })
      .addCase(changePassword.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload?.errorType || "default";
      });
    builder.addCase(logout.fulfilled, (state) => {
      state.user = null;
      state.role = null;
      state.permissions = [];
      state.institution = null;
      state.mustChangePassword = false;
      state.status = "idle";
      state.error = null;
    });
  },
});
export const { clearError } = authSlice.actions;
export const selectUser = (state) => state.auth.user;
export const selectRole = (state) => state.auth.role;
export const selectPermissions = (state) => state.auth.permissions;
export const selectInstitution = (state) => state.auth.institution;
export const selectAuthStatus = (state) => state.auth.status;
export const selectAuthError = (state) => state.auth.error;
export const selectMustChangePwd = (state) => state.auth.mustChangePassword;
export const selectIsLoggedIn = (state) => !!state.auth.user;

export default authSlice.reducer;
