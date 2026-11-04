import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { api } from "../../services/api";
import { fetchAll } from "../../services/lookups";
import { toRejection } from "../../services/errorType";

async function loadSubjects() {
  const rows = await fetchAll("/subject", {}, (r) => ({
    rows: r?.data || [],
    pagination: r?.pagination,
  }));
  return rows.map((s) => ({
    subjectCode: s.subjectCode,
    name: s.name,
    status: s.status,
  }));
}

async function loadSubjectsSafe() {
  try {
    return await loadSubjects();
  } catch {
    return null;
  }
}

function write(type, call) {
  return createAsyncThunk(type, async (arg, { rejectWithValue }) => {
    try {
      await call(arg);
      return await loadSubjectsSafe();
    } catch (err) {
      return rejectWithValue(toRejection(err));
    }
  });
}

export const fetchSubjects = createAsyncThunk(
  "subjects/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      return await loadSubjects();
    } catch (err) {
      return rejectWithValue(toRejection(err));
    }
  },
);

export const createSubject = write("subjects/create", ({ subjectCode, name }) =>
  api.postText("/subject", { subjectCode, name }),
);
export const updateSubject = write("subjects/update", ({ subjectCode, name }) =>
  api.patchText("/subject", { subjectCode, name }),
);
export const changeSubjectStatus = write(
  "subjects/changeStatus",
  ({ subjectCode, status }) =>
    api.patchText("/subject/status", { subjectCode, status }),
);

const subjectsSlice = createSlice({
  name: "subjects",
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
    const applyList = (state, action) => {
      if (action.payload) {
        state.list = action.payload;
        state.status = "succeeded";
      } else {
        state.status = "idle";
      }
    };
    builder
      .addCase(fetchSubjects.pending, (state) => {
        if (state.list.length === 0) state.status = "loading";
        state.error = null;
      })
      .addCase(fetchSubjects.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.list = action.payload;
      })
      .addCase(fetchSubjects.rejected, (state, action) => {
        if (state.list.length === 0) state.status = "failed";
        state.error = action.payload?.errorType || "default";
      })
      .addCase(createSubject.fulfilled, applyList)
      .addCase(updateSubject.fulfilled, applyList)
      .addCase(changeSubjectStatus.fulfilled, applyList);
  },
});

export const { clearError } = subjectsSlice.actions;
export const selectSubjectsList = (state) => state.subjects.list;
export const selectSubjectsStatus = (state) => state.subjects.status;
export const selectSubjectsError = (state) => state.subjects.error;
export default subjectsSlice.reducer;
