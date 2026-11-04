import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { api } from "../../services/api";
import { toRejection } from "../../services/errorType";

function mapEvent(e) {
  const isSystem = e.actor === "system";
  return {
    auditEventId: e.publicEventId,
    action: e.action,
    actor: {
      type: isSystem ? "system" : "user",
      role: isSystem ? "system" : e.role || null,
      userId: isSystem ? null : e.usersIntitutionalId || null,
    },
    resource: {
      resourceType: e.resource?.resourceType || "—",
      resourceId: e.resource?.publicResourceId || null,
    },
    changes: {
      before: e.changes?.before ?? null,
      after: e.changes?.after ?? null,
    },
    reason: e.reason || null,
    createdAt: e.createdAt,
  };
}

export const fetchAuditEvents = createAsyncThunk(
  "audit/fetchAll",
  async ({ role, page = 1, pageSize = 10 } = {}, { rejectWithValue }) => {
    try {
      const query = { page, limit: pageSize };
      if (role && role !== "all") query.role = role;
      const res = await api.get("/audit", query);
      const block = res?.events || {};
      const rows = block.data || [];
      const p = block.pagination || {};
      return {
        events: rows.map(mapEvent),
        total: p.total ?? rows.length,
        page: p.page ?? page,
        pageSize: p.limit ?? pageSize,
      };
    } catch (err) {
      return rejectWithValue(toRejection(err));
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
