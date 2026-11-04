import { useEffect, useState, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchAuditEvents,
  selectAuditEvents,
  selectAuditTotal,
  selectAuditPage,
  selectAuditPageSize,
  selectAuditStatus,
  selectAuditError,
} from "../../store/slices/auditSlice";
import { usePermission } from "../../hooks/usePermission";
import { C } from "../../src/components/ui/token";
import { PageHeader } from "../../src/components/ui/PageHeader";
import { FilterChips } from "../../src/components/ui/FilterChips";
import { Pagination } from "../../src/components/ui/Pagination";
import { Modal } from "../../src/components/ui/Modal";
import { FormSection } from "../../src/components/ui/FormSection";
import { RoleBadge } from "../../src/components/ui/RoleBadge";
import { LoadingSkeleton } from "../../src/components/ui/LoadingSkeleton";
import { ErrorState } from "../../src/components/ui/ErrorState";
import { EmptyState } from "../../src/components/ui/EmptyState";
const ROLE_FILTERS = [
  { value: "all", label: "All roles" },
  { value: "owner", label: "Owner" },
  { value: "principal", label: "Principal" },
  { value: "admin", label: "Admin" },
  { value: "hod", label: "HOD" },
  { value: "teacher", label: "Teacher" },
  { value: "accountant", label: "Accountant" },
  { value: "system", label: "System" },
];
const ACTION_LABELS = {
  INSTITUTION_INITIALIZED: "Institution set up",
  PASSWORD_CHANGED: "Password changed",
  USER_CREATED: "User created",
  USER_STATUS_UPDATED: "User status changed",
  ACADEMIC_YEAR_CREATED: "Academic year created",
  ACADEMIC_YEAR_STATUS_CHANGED: "Academic year status changed",
  NOTICE_CREATED: "Notice posted",
  NOTICE_STATUS_CHANGE: "Notice status changed",
  PAYMENT_CREATED: "Payment recorded",
  PAYMENT_REVERSED: "Payment reversed",
};

const shortId = (id) => (id ? `…${String(id).slice(-6)}` : "—");

function fmtTime(iso) {
  const d = new Date(iso);
  return d.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function fmtTimeShort(iso) {
  const d = new Date(iso);
  return d.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
function DiffSection({ label, data }) {
  if (!data)
    return (
      <div className="f-sans text-xs py-1" style={{ color: C.inkSoft }}>
        {label}: <em>none</em>
      </div>
    );
  return (
    <div className="mb-3">
      <div className="f-sans text-xs mb-1" style={{ color: C.inkSoft }}>
        {label}
      </div>
      <div
        className="p-3"
        style={{ background: C.paperDeep, border: `1px solid ${C.line}` }}
      >
        {Object.entries(data).map(([k, v]) => (
          <div
            key={k}
            className="grid text-xs"
            style={{ gridTemplateColumns: "140px 1fr" }}
          >
            <span className="f-mono" style={{ color: C.inkSoft }}>
              {k}
            </span>
            <span className="f-sans" style={{ color: C.ink }}>
              {v === null || v === undefined ? (
                <em style={{ color: C.line }}>null</em>
              ) : typeof v === "object" ? (
                JSON.stringify(v)
              ) : (
                String(v)
              )}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AuditPage() {
  const dispatch = useDispatch();
  const can = usePermission();

  const events = useSelector(selectAuditEvents);
  const total = useSelector(selectAuditTotal);
  const page = useSelector(selectAuditPage);
  const pageSize = useSelector(selectAuditPageSize);
  const fetchStatus = useSelector(selectAuditStatus);
  const error = useSelector(selectAuditError);

  const [roleFilter, setRoleFilter] = useState("all");
  const [selected, setSelected] = useState(null);
  const [detailOpen, setDetailOpen] = useState(false);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const load = useCallback(
    (p = 1, role = roleFilter) => {
      dispatch(fetchAuditEvents({ role, page: p, pageSize }));
    },
    [dispatch, roleFilter, pageSize],
  );

  useEffect(() => {
    load(1, "all");
  }, [dispatch]);

  function handleRoleFilter(role) {
    setRoleFilter(role);
    load(1, role);
  }

  function handlePageChange(p) {
    load(p, roleFilter);
  }

  function openDetail(event) {
    setSelected(event);
    setDetailOpen(true);
  }

  if (!can("audit.read")) {
    return (
      <div>
        <PageHeader title="Audit log" />
        <div
          className="f-sans text-sm py-10 text-center"
          style={{
            border: `1px solid ${C.oxblood}`,
            borderTop: `3px solid ${C.oxblood}`,
            background: "#F9F4F4",
            color: C.oxblood,
          }}
        >
          You don't have permission to view the audit log.
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Audit log"
        subtitle="Who changed what: users, academic years, notices, payments and password changes. Append-only."
      />
      <div
        className="f-mono text-xs px-3 py-2 mb-5 flex items-center gap-2"
        style={{
          background: "#F6F5F0",
          border: `1px solid ${C.line}`,
          width: "fit-content",
        }}
      >
        <span style={{ color: C.green }}>●</span>
        <span style={{ color: C.inkSoft }}>
          append-only · no edits · no deletions · {total} events recorded
        </span>
      </div>
      <div className="mb-4">
        <FilterChips
          options={ROLE_FILTERS}
          active={roleFilter}
          onChange={handleRoleFilter}
        />
      </div>
      {fetchStatus === "loading" && (
        <LoadingSkeleton columns="160px 100px 1.4fr 1.8fr 1fr" rows={8} />
      )}
      {fetchStatus === "failed" && (
        <ErrorState errorType={error} onRetry={() => load(page, roleFilter)} />
      )}
      {fetchStatus === "succeeded" && events.length === 0 && (
        <EmptyState
          title="No audit events found"
          description="Try adjusting the role filter."
        />
      )}
      {fetchStatus === "succeeded" && events.length > 0 && (
        <>
          <div style={{ border: `1px solid ${C.line}` }}>
            <div
              className="grid f-sans text-xs px-4 py-2"
              style={{
                gridTemplateColumns: "160px 100px 1.4fr 1.8fr 1fr",
                background: C.paperDeep,
                color: C.inkSoft,
                borderBottom: `1px solid ${C.line}`,
              }}
            >
              <div>Time</div>
              <div>Role</div>
              <div>Actor ID</div>
              <div>Action</div>
              <div>Resource</div>
            </div>
            {events.map((e, i) => (
              <div
                key={e.auditEventId}
                className="grid px-4 py-3 text-sm items-center"
                style={{
                  gridTemplateColumns: "160px 100px 1.4fr 1.8fr 1fr",
                  borderBottom:
                    i < events.length - 1 ? `1px solid ${C.line}` : "none",
                  cursor: "pointer",
                }}
                onClick={() => openDetail(e)}
              >
                <span className="f-mono text-xs" style={{ color: C.inkSoft }}>
                  {fmtTimeShort(e.createdAt)}
                </span>
                {e.actor.role ? (
                  <RoleBadge role={e.actor.role} />
                ) : (
                  <span className="f-sans text-xs">—</span>
                )}
                <span className="f-mono text-xs" title={e.actor.userId || ""}>
                  {e.actor.role === "system"
                    ? "System"
                    : shortId(e.actor.userId)}
                </span>
                <div>
                  <div className="f-sans text-xs font-medium">
                    {ACTION_LABELS[e.action] || e.action}
                  </div>
                  {e.reason && (
                    <div
                      className="f-sans text-xs mt-0.5"
                      style={{ color: C.inkSoft }}
                    >
                      Reason: {e.reason}
                    </div>
                  )}
                </div>
                <span className="f-sans text-xs" style={{ color: C.inkSoft }}>
                  {e.resource.resourceType}{" "}
                  <span className="f-mono" title={e.resource.resourceId || ""}>
                    {shortId(e.resource.resourceId)}
                  </span>
                </span>
              </div>
            ))}
          </div>
          <Pagination
            page={page}
            totalPages={totalPages}
            total={total}
            pageSize={pageSize}
            onChange={handlePageChange}
          />
        </>
      )}
      <Modal
        open={detailOpen}
        title="Audit event detail"
        onClose={() => setDetailOpen(false)}
        width={520}
      >
        {selected && (
          <>
            <FormSection title="Event">
              {[
                { label: "Event ID", value: selected.auditEventId, mono: true },
                {
                  label: "Action",
                  value: ACTION_LABELS[selected.action] || selected.action,
                  mono: false,
                },
                {
                  label: "Timestamp",
                  value: fmtTime(selected.createdAt),
                  mono: true,
                },
                { label: "Reason", value: selected.reason || "—", mono: false },
              ].map((row) => (
                <div
                  key={row.label}
                  className="grid"
                  style={{ gridTemplateColumns: "140px 1fr" }}
                >
                  <span className="f-sans text-xs" style={{ color: C.inkSoft }}>
                    {row.label}
                  </span>
                  <span className={`text-sm ${row.mono ? "f-mono" : "f-sans"}`}>
                    {row.value}
                  </span>
                </div>
              ))}
            </FormSection>
            <FormSection title="Actor">
              <div
                className="grid"
                style={{ gridTemplateColumns: "140px 1fr" }}
              >
                <span className="f-sans text-xs" style={{ color: C.inkSoft }}>
                  User ID
                </span>
                <span className="f-mono text-sm">
                  {selected.actor.userId || "—"}
                </span>
              </div>
              <div
                className="grid"
                style={{ gridTemplateColumns: "140px 1fr" }}
              >
                <span className="f-sans text-xs" style={{ color: C.inkSoft }}>
                  Role
                </span>
                {selected.actor.role ? (
                  <RoleBadge role={selected.actor.role} />
                ) : (
                  <span className="f-sans text-sm">—</span>
                )}
              </div>
            </FormSection>
            <FormSection title="Resource">
              <div
                className="grid"
                style={{ gridTemplateColumns: "140px 1fr" }}
              >
                <span className="f-sans text-xs" style={{ color: C.inkSoft }}>
                  Type
                </span>
                <span className="f-sans text-sm">
                  {selected.resource.resourceType}
                </span>
              </div>
              <div
                className="grid"
                style={{ gridTemplateColumns: "140px 1fr" }}
              >
                <span className="f-sans text-xs" style={{ color: C.inkSoft }}>
                  Resource ID
                </span>
                <span className="f-mono text-sm">
                  {selected.resource.resourceId || "—"}
                </span>
              </div>
            </FormSection>
            <div
              className="mb-2 f-sans text-xs pb-1"
              style={{ color: C.inkSoft, borderBottom: `1px solid ${C.line}` }}
            >
              Changes
            </div>
            <div
              className="grid gap-3"
              style={{ gridTemplateColumns: "1fr 1fr" }}
            >
              <DiffSection label="Before" data={selected.changes?.before} />
              <DiffSection label="After" data={selected.changes?.after} />
            </div>
            <div
              className="f-sans text-xs px-3 py-2 mt-4"
              style={{
                background: C.paperDeep,
                color: C.inkSoft,
                borderLeft: `3px solid ${C.line}`,
              }}
            >
              Audit events are immutable. This record cannot be edited or
              deleted.
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}
