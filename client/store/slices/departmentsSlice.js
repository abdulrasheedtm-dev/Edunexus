import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { api } from "../../services/api";
import { fetchAll } from "../../services/lookups";
import { toRejection } from "../../services/errorType";

const NO_HOD = "not assigned";

async function loadDepartments() {
  const rows = await fetchAll("/department", {}, (r) => ({
    rows: r?.data || [],
    pagination: r?.pagination,
  }));
  return rows.map((d) => ({
    departmentCode: d.departmentCode,
    name: d.name,
    status: d.status,
    hodName: d.hodName && d.hodName.toLowerCase() !== NO_HOD ? d.hodName : null,
  }));
}

async function loadDepartmentsSafe() {
  try {
    return await loadDepartments();
  } catch {
    return null;
  }
}

function write(type, call) {
  return createAsyncThunk(type, async (arg, { rejectWithValue }) => {
    try {
      await call(arg);
      return await loadDepartmentsSafe();
    } catch (err) {
      return rejectWithValue(toRejection(err));
    }
  });
}

export const fetchDepartments = createAsyncThunk(
  "departments/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      return await loadDepartments();
    } catch (err) {
      return rejectWithValue(toRejection(err));
    }
  },
);

export const fetchHodUsers = createAsyncThunk(
  "departments/fetchHodUsers",
  async (_, { rejectWithValue }) => {
    try {
      const rows = await fetchAll(
        "/users/allusers",
        { role: "hod", status: "active" },
        (r) => ({
          rows: r?.data || [],
          pagination: r?.pagination,
        }),
      );
      return rows.map((u) => ({
        userId: u.institutionalId,
        institutionalId: u.institutionalId,
        name: u.name,
        email: u.email,
      }));
    } catch (err) {
      return rejectWithValue(toRejection(err));
    }
  },
);

export const createDepartment = write(
  "departments/create",
  ({ departmentCode, name }) =>
    api.postText("/department", { departmentCode, name }),
);
export const updateDepartment = write(
  "departments/update",
  ({ departmentCode, name }) =>
    api.patchText("/department", { departmentCode, name }),
);
export const changeDepartmentStatus = write(
  "departments/changeStatus",
  ({ departmentCode, status }) =>
    api.patchText("/department/status", { departmentCode, status }),
);
export const assignHod = write(
  "departments/assignHod",
  ({ departmentCode, departmentName, institutionalId, name }) =>
    api.postText("/hod", {
      departmentCode,
      departmentName,
      institutionalId,
      name,
    }),
);
export const changeHod = write(
  "departments/changeHod",
  ({ departmentCode, departmentName, institutionalId, name }) =>
    api.patchText("/hod/change", {
      departmentCode,
      departmentName,
      institutionalId,
      name,
    }),
);
export const removeHod = write(
  "departments/removeHod",
  ({ departmentCode, departmentName, name }) =>
    api.patchText("/hod/remove", { departmentCode, departmentName, name }),
);

const departmentsSlice = createSlice({
  name: "departments",
  initialState: {
    list: [],
    hodUsers: [],
    status: "idle",
    hodUsersStatus: "idle",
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
      .addCase(fetchDepartments.pending, (state) => {
        if (state.list.length === 0) state.status = "loading";
        state.error = null;
      })
      .addCase(fetchDepartments.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.list = action.payload;
      })
      .addCase(fetchDepartments.rejected, (state, action) => {
        if (state.list.length === 0) state.status = "failed";
        state.error = action.payload?.errorType || "default";
      })
      .addCase(fetchHodUsers.pending, (state) => {
        state.hodUsersStatus = "loading";
      })
      .addCase(fetchHodUsers.fulfilled, (state, action) => {
        state.hodUsersStatus = "succeeded";
        state.hodUsers = action.payload;
      })
      .addCase(fetchHodUsers.rejected, (state) => {
        state.hodUsersStatus = "failed";
      })
      .addCase(createDepartment.fulfilled, applyList)
      .addCase(updateDepartment.fulfilled, applyList)
      .addCase(changeDepartmentStatus.fulfilled, applyList)
      .addCase(assignHod.fulfilled, applyList)
      .addCase(changeHod.fulfilled, applyList)
      .addCase(removeHod.fulfilled, applyList);
  },
});

export const { clearError } = departmentsSlice.actions;
export const selectDepartmentsList = (state) => state.departments.list;
export const selectHodUsers = (state) => state.departments.hodUsers;
export const selectHodUsersStatus = (state) => state.departments.hodUsersStatus;
export const selectDepartmentsStatus = (state) => state.departments.status;
export const selectDepartmentsError = (state) => state.departments.error;
export default departmentsSlice.reducer;
