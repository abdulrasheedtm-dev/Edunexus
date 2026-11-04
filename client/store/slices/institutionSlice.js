import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { api } from "../../services/api";
import { toRejection } from "../../services/errorType";

function mapInstitution(d, fallbackCode) {
  const x = d || {};
  return {
    name: x.name ?? x.institutionName ?? x.institution_name ?? "",
    email: x.email ?? x.institutionEmail ?? x.institution_email ?? "",
    phone: x.phone ?? x.institutionPhone ?? "",
    institutionCode: x.institutionCode ?? x.instituteCode ?? fallbackCode ?? "",
    status: x.status ?? "active",
    setupCompleted:
      typeof x.setupCompleted === "boolean" ? x.setupCompleted : null,
    updatedAt: x.updatedAt ?? null,
  };
}

const MISSING_CODE = {
  errorType: "MissingCode",
  message:
    "The institute code is not stored in this browser. Sign out and sign in again.",
};

async function loadInstitution(code) {
  const res = await api.get("/institution", { institutionCode: code });
  return mapInstitution(res?.data, code);
}

export const fetchInstitution = createAsyncThunk(
  "institution/fetch",
  async (_, { getState, rejectWithValue }) => {
    const code = getState().auth.instituteCode;
    if (!code) return rejectWithValue(MISSING_CODE);
    try {
      return await loadInstitution(code);
    } catch (err) {
      return rejectWithValue(toRejection(err));
    }
  },
);

export const updateInstitution = createAsyncThunk(
  "institution/update",
  async ({ name, email, phone }, { getState, rejectWithValue }) => {
    const code = getState().auth.instituteCode;
    if (!code) return rejectWithValue(MISSING_CODE);
    try {
      await api.patchText(
        "/institution",
        { name, email, phone },
        { institutionCode: code },
      );
      try {
        return await loadInstitution(code);
      } catch {
        return null;
      }
    } catch (err) {
      return rejectWithValue(toRejection(err));
    }
  },
);

const institutionSlice = createSlice({
  name: "institution",
  initialState: {
    data: null,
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
      .addCase(fetchInstitution.pending, (state) => {
        if (!state.data) state.status = "loading";
        state.error = null;
      })
      .addCase(fetchInstitution.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.data = action.payload;
      })
      .addCase(fetchInstitution.rejected, (state, action) => {
        if (!state.data) state.status = "failed";
        state.error = action.payload?.errorType || "default";
      })
      .addCase(updateInstitution.fulfilled, (state, action) => {
        if (action.payload) {
          state.data = action.payload;
          state.status = "succeeded";
        } else {
          state.status = "idle";
        }
      });
  },
});

export const { clearError } = institutionSlice.actions;
export const selectInstitutionData = (state) => state.institution.data;
export const selectInstitutionStatus = (state) => state.institution.status;
export const selectInstitutionError = (state) => state.institution.error;
export default institutionSlice.reducer;
