import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  api,
  setAccessToken,
  clearAccessToken,
  refreshSession,
} from "../../services/api";

const CODE_KEY = "edunexus_institute_code";
function loadInstituteCode() {
  try {
    return localStorage.getItem(CODE_KEY);
  } catch {
    return null;
  }
}
function saveInstituteCodeToStorage(code) {
  try {
    if (code) localStorage.setItem(CODE_KEY, code);
  } catch {}
}

export const restoreSession = createAsyncThunk(
  "auth/restoreSession",
  async (_, { rejectWithValue }) => {
    try {
      const data = await refreshSession();
      setAccessToken(data.accessToken);
      return data;
    } catch {
      return rejectWithValue({
        errorType: "Unauthorized",
        message: "No active session",
      });
    }
  },
);

export const login = createAsyncThunk(
  "auth/login",
  async ({ instituteCode, email, password }, { rejectWithValue }) => {
    try {
      const data = await api.authPost("/auth/login", {
        instituteCode,
        email,
        password,
      });
      if (data.passwordChangeRequired) {
        return {
          passwordChangeRequired: true,
          passwordChangeToken: data.passwordChangeToken,
          instituteCode,
        };
      }
      setAccessToken(data.accessToken);
      return { user: data.user, passwordChangeRequired: false, instituteCode };
    } catch (err) {
      return rejectWithValue({
        errorType: err.errorType || "default",
        message: err.message || "Login failed",
      });
    }
  },
);

export const changePassword = createAsyncThunk(
  "auth/changePassword",
  async (
    { newPassword, confirmPassword, passwordChangeToken },
    { rejectWithValue },
  ) => {
    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL || "http://localhost:3000"}/api/v1/change-password`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${passwordChangeToken}`,
          },
          credentials: "include",
          body: JSON.stringify({ newPassword, confirmPassword }),
        },
      );
      let data = null;
      try {
        data = await res.json();
      } catch {
        /* non-JSON body */
      }
      if (!res.ok) {
        const errorType =
          res.status === 401
            ? "TokenExpired"
            : res.status === 429
              ? "RateLimited"
              : res.status === 400
                ? "BadRequest"
                : "default";
        return rejectWithValue({
          errorType,
          message: data?.message || "Password change failed",
          details: data?.details,
        });
      }
      return data;
    } catch (err) {
      return rejectWithValue({
        errorType: "default",
        message: err.message || "Network error",
      });
    }
  },
);

export const logout = createAsyncThunk("auth/logout", async () => {
  try {
    await api.post("/auth/logout");
  } catch {
  } finally {
    clearAccessToken();
  }
});

export const logoutAll = createAsyncThunk("auth/logoutAll", async () => {
  try {
    await api.post("/auth/logout-all");
  } catch {
  } finally {
    clearAccessToken();
  }
});

const clearSessionState = (state) => {
  state.user = null;
  state.mustChangePassword = false;
  state.passwordChangeToken = null;
  state.status = "idle";
  state.error = null;
};

const authSlice = createSlice({
  name: "auth",
  initialState: {
    user: null,
    instituteCode: loadInstituteCode(),
    mustChangePassword: false,
    passwordChangeToken: null,
    status: "restoring",
    error: null,
  },
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setInstituteCode: (state, action) => {
      state.instituteCode = action.payload;
      saveInstituteCodeToStorage(action.payload);
    },
    sessionExpired: clearSessionState,
    cancelPasswordChange: clearSessionState,
    sessionReplaced: (state, action) => {
      state.user = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(restoreSession.pending, (state) => {
        state.status = "restoring";
        state.error = null;
      })
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.user = action.payload.user;
      })
      .addCase(restoreSession.rejected, (state) => {
        state.status = "idle";
        state.user = null;
      });
    builder
      .addCase(login.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.status = "succeeded";
        if (action.payload.instituteCode) {
          state.instituteCode = action.payload.instituteCode;
          saveInstituteCodeToStorage(action.payload.instituteCode);
        }
        if (action.payload.passwordChangeRequired) {
          state.mustChangePassword = true;
          state.passwordChangeToken = action.payload.passwordChangeToken;
          state.user = null;
        } else {
          state.mustChangePassword = false;
          state.passwordChangeToken = null;
          state.user = action.payload.user;
        }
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
        state.passwordChangeToken = null;
      })
      .addCase(changePassword.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload?.errorType || "default";
      });
    builder
      .addCase(logout.fulfilled, clearSessionState)
      .addCase(logoutAll.fulfilled, clearSessionState);
  },
});

export const {
  clearError,
  setInstituteCode,
  sessionExpired,
  cancelPasswordChange,
  sessionReplaced,
} = authSlice.actions;

export const selectUser = (state) => state.auth.user;
export const selectRole = (state) => state.auth.user?.role || null;
export const selectInstituteCode = (state) => state.auth.instituteCode;
export const selectAuthStatus = (state) => state.auth.status;
export const selectAuthError = (state) => state.auth.error;
export const selectMustChangePwd = (state) => state.auth.mustChangePassword;
export const selectPasswordChangeToken = (state) =>
  state.auth.passwordChangeToken;
export const selectIsLoggedIn = (state) => !!state.auth.user;
export const selectInstitution = (state) => state.institution?.data ?? null;

export default authSlice.reducer;
