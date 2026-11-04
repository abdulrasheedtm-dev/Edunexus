import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { api } from "../../services/api";
import { loadClasses } from "../../services/lookups";
import { toRejection } from "../../services/errorType";

export const classKey = (academicYear, departmentName, className) =>
  `${academicYear}|${departmentName}|${className}`;

async function loadAll() {
  const rows = await loadClasses();
  return rows.map((c) => ({
    classId: classKey(c.academicYearLabel, c.departmentName, c.name),
    classCode: c.classCode,
    name: c.name,
    status: c.status,
    departmentName: c.departmentName,
    academicYearLabel: c.academicYearLabel,
  }));
}
async function loadAllSafe() {
  try {
    return await loadAll();
  } catch {
    return null;
  }
}

function write(type, call) {
  return createAsyncThunk(type, async (arg, { rejectWithValue }) => {
    try {
      await call(arg);
      return await loadAllSafe();
    } catch (err) {
      return rejectWithValue(toRejection(err));
    }
  });
}

export const fetchClasses = createAsyncThunk(
  "classes/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      return await loadAll();
    } catch (err) {
      return rejectWithValue(toRejection(err));
    }
  },
);

export const createClass = write(
  "classes/create",
  ({ academicYear, departmentName, classCode, name }) =>
    api.postText("/class", { academicYear, departmentName, classCode, name }),
);
export const updateClass = write(
  "classes/update",
  ({ academicYear, departmentName, className, name }) =>
    api.patchText("/class", { academicYear, departmentName, className, name }),
);
export const changeClassStatus = write(
  "classes/changeStatus",
  ({ academicYear, departmentName, className, status }) =>
    api.patchText("/class/status", {
      academicYear,
      departmentName,
      className,
      status,
    }),
);

const classesSlice = createSlice({
  name: "classes",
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
      .addCase(fetchClasses.pending, (state) => {
        if (state.list.length === 0) state.status = "loading";
        state.error = null;
      })
      .addCase(fetchClasses.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.list = action.payload;
      })
      .addCase(fetchClasses.rejected, (state, action) => {
        if (state.list.length === 0) state.status = "failed";
        state.error = action.payload?.errorType || "default";
      })
      .addCase(createClass.fulfilled, applyList)
      .addCase(updateClass.fulfilled, applyList)
      .addCase(changeClassStatus.fulfilled, applyList);
  },
});

export const { clearError } = classesSlice.actions;
export const selectClassesList = (state) => state.classes.list;
export const selectClassesStatus = (state) => state.classes.status;
export const selectClassesError = (state) => state.classes.error;
export default classesSlice.reducer;
