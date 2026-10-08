import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { api } from "../../services/api";
const NOW = Date.now();
const m = (ms) => new Date(NOW - ms).toISOString();
const MOCK_AUDIT_EVENTS = [
  {
    auditEventId: "ae_001",
    actor: { userId: "u_001", role: "owner" },
    institutionId: "inst_001",
    action: "INSTITUTION_UPDATED",
    resource: { resourceType: "Institution", resourceId: "inst_001" },
    changes: {
      before: { name: "Ashcroft Inst" },
      after: { name: "Ashcroft Institute" },
    },
    reason: null,
    createdAt: m(1000 * 60 * 2),
  },
  {
    auditEventId: "ae_002",
    actor: { userId: "u_003", role: "admin" },
    institutionId: "inst_001",
    action: "STUDENT_CREATED",
    resource: { resourceType: "Student", resourceId: "st_005" },
    changes: {
      before: null,
      after: { name: "Fatima Noor", institutionalId: "STU-005" },
    },
    reason: null,
    createdAt: m(1000 * 60 * 8),
  },
  {
    auditEventId: "ae_003",
    actor: { userId: "u_004", role: "hod" },
    institutionId: "inst_001",
    action: "MARKS_UPDATED",
    resource: { resourceType: "Marks", resourceId: "mk_019" },
    changes: { before: { marksObtained: 18 }, after: { marksObtained: 21 } },
    reason: "Rechecked paper",
    createdAt: m(1000 * 60 * 15),
  },
  {
    auditEventId: "ae_004",
    actor: { userId: "u_005", role: "teacher" },
    institutionId: "inst_001",
    action: "ATTENDANCE_MARKED",
    resource: { resourceType: "Attendance", resourceId: "att_031" },
    changes: {
      before: null,
      after: { status: "present", studentId: "st_001" },
    },
    reason: null,
    createdAt: m(1000 * 60 * 22),
  },
  {
    auditEventId: "ae_005",
    actor: { userId: "u_003", role: "admin" },
    institutionId: "inst_001",
    action: "TEACHER_STATUS_CHANGED",
    resource: { resourceType: "Teacher", resourceId: "t_003" },
    changes: { before: { status: "active" }, after: { status: "inactive" } },
    reason: "Extended leave",
    createdAt: m(1000 * 60 * 40),
  },
  {
    auditEventId: "ae_006",
    actor: { userId: "u_001", role: "owner" },
    institutionId: "inst_001",
    action: "ROLE_ASSIGNED",
    resource: { resourceType: "User", resourceId: "u_006" },
    changes: { before: { role: "teacher" }, after: { role: "hod" } },
    reason: "Promoted to HOD",
    createdAt: m(1000 * 60 * 65),
  },
  {
    auditEventId: "ae_007",
    actor: { userId: "u_008", role: "accountant" },
    institutionId: "inst_001",
    action: "PAYMENT_CREATED",
    resource: { resourceType: "Payment", resourceId: "pay_044" },
    changes: { before: null, after: { amount: 12000, studentId: "st_002" } },
    reason: null,
    createdAt: m(1000 * 60 * 90),
  },
  {
    auditEventId: "ae_008",
    actor: { userId: "u_005", role: "teacher" },
    institutionId: "inst_001",
    action: "ASSESSMENT_STATUS_CHANGED",
    resource: { resourceType: "Assessment", resourceId: "as_001" },
    changes: {
      before: { status: "scheduled" },
      after: { status: "completed" },
    },
    reason: null,
    createdAt: m(1000 * 60 * 120),
  },
  {
    auditEventId: "ae_009",
    actor: { userId: "u_003", role: "admin" },
    institutionId: "inst_001",
    action: "DEPARTMENT_HOD_ASSIGNED",
    resource: { resourceType: "Department", resourceId: "d_002" },
    changes: { before: { hodUserId: null }, after: { hodUserId: "u_009" } },
    reason: null,
    createdAt: m(1000 * 60 * 180),
  },
  {
    auditEventId: "ae_010",
    actor: { userId: "u_001", role: "owner" },
    institutionId: "inst_001",
    action: "ACADEMIC_YEAR_ACTIVATED",
    resource: { resourceType: "AcademicYear", resourceId: "ay_003" },
    changes: { before: { status: "inactive" }, after: { status: "active" } },
    reason: null,
    createdAt: m(1000 * 60 * 240),
  },
  {
    auditEventId: "ae_011",
    actor: { userId: "u_004", role: "hod" },
    institutionId: "inst_001",
    action: "MARKS_CREATED",
    resource: { resourceType: "Marks", resourceId: "mk_020" },
    changes: {
      before: null,
      after: { marksObtained: 22, studentId: "st_003" },
    },
    reason: null,
    createdAt: m(1000 * 60 * 300),
  },
  {
    auditEventId: "ae_012",
    actor: { userId: "u_003", role: "admin" },
    institutionId: "inst_001",
    action: "CLASS_CREATED",
    resource: { resourceType: "Class", resourceId: "c_006" },
    changes: {
      before: null,
      after: { name: "Grade 12-B", classCode: "CS-12B" },
    },
    reason: null,
    createdAt: m(1000 * 60 * 360),
  },
];
const MOCK_MODE = true;
export const fetchAuditEvents = createAsyncThunk(
  "audit/fetchAll",
  async (
    { role, action, page = 1, pageSize = 10 } = {},
    { rejectWithValue },
  ) => {
    try {
      if (MOCK_MODE) {
        let filtered = [...MOCK_AUDIT_EVENTS];
        if (role && role !== "all")
          filtered = filtered.filter((e) => e.actor.role === role);
        if (action && action !== "all")
          filtered = filtered.filter((e) =>
            e.action.toLowerCase().includes(action.toLowerCase()),
          );
        const total = filtered.length;
        const paginated = filtered.slice(
          (page - 1) * pageSize,
          page * pageSize,
        );
        return await new Promise((res) =>
          setTimeout(
            () => res({ events: paginated, total, page, pageSize }),
            500,
          ),
        );
      }
      const params = new URLSearchParams({ page, pageSize });
      if (role && role !== "all") params.append("role", role);
      if (action && action !== "all") params.append("action", action);
      return await api.get(`/audit?${params.toString()}`);
    } catch (err) {
      return rejectWithValue({
        errorType: err.errorType || "default",
        message: err.message,
      });
    }
  },
);
const auditSlice = createSlice({
  name: "audit",
  initialState: {
    events: [],
    total: 0,
    page: 1,
    pageSize: 10,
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
      .addCase(fetchAuditEvents.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchAuditEvents.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.events = action.payload.events;
        state.total = action.payload.total;
        state.page = action.payload.page;
        state.pageSize = action.payload.pageSize;
      })
      .addCase(fetchAuditEvents.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload?.errorType || "default";
      });
  },
});
export const { clearError } = auditSlice.actions;
export const selectAuditEvents = (state) => state.audit.events;
export const selectAuditTotal = (state) => state.audit.total;
export const selectAuditPage = (state) => state.audit.page;
export const selectAuditPageSize = (state) => state.audit.pageSize;
export const selectAuditStatus = (state) => state.audit.status;
export const selectAuditError = (state) => state.audit.error;
export default auditSlice.reducer;
