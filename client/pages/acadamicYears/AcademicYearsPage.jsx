import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchAcademicYears,
  createAcademicYear,
  updateAcademicYear,
  changeAcademicYearStatus,
  clearError,
  selectAcademicYearsList,
  selectActiveAcademicYear,
  selectAcademicYearsStatus,
  selectAcademicYearsError,
} from "../../store/slices/academicYearsSlice";
import { usePermission } from "../../hooks/usePermission";
import { C } from "../../src/components/ui/token";
import { PageHeader } from "../../src/components/ui/PageHeader";
import { Button } from "../../src/components/ui/Button";
import { StatusChip } from "../../src/components/ui/StatusChip";
import { MetricTile } from "../../src/components/ui/MetricTile";
import { LedgerTable } from "../../src/components/ui/LedgerTable";
import { Modal } from "../../src/components/ui/Modal";
import { FormSection } from "../../src/components/ui/FormSection";
import { Input } from "../../src/components/ui/Input";
import { LoadingSkeleton } from "../../src/components/ui/LoadingSkeleton";
import { ErrorState } from "../../src/components/ui/ErrorState";
import { EmptyState } from "../../src/components/ui/EmptyState";
import { Bracket } from "../../src/components/ui/Bracket";
function formatDate(dateStr) {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}
function getErrorMessage(errorType) {
  const map = {
    Conflict: "Another academic year is already active. Deactivate it first.",
    ResourceUnavailable: "This academic year no longer exists.",
    default: "Something went wrong. Please try again.",
  };
  return map[errorType] || map.default;
}
export function AcademicYearsPage() {
  const dispatch = useDispatch();
  const can = usePermission();
  const years = useSelector(selectAcademicYearsList);
  const activeYear = useSelector(selectActiveAcademicYear);
  const fetchStatus = useSelector(selectAcademicYearsStatus);
  const error = useSelector(selectAcademicYearsError);
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [saving, setSaving] = useState(false);
  const [inlineError, setInlineError] = useState(null);
  const [form, setForm] = useState({ label: "", startDate: "", endDate: "" });
  const [formErrors, setFormErrors] = useState({});
  useEffect(() => {
    if (fetchStatus === "idle") dispatch(fetchAcademicYears());
  }, [dispatch, fetchStatus]);
  function validateForm() {
    const errors = {};
    if (!form.label.trim()) errors.label = "Label is required (e.g. 2026–27)";
    if (!form.startDate) errors.startDate = "Start date is required";
    if (!form.endDate) errors.endDate = "End date is required";
    if (form.startDate && form.endDate && form.startDate >= form.endDate)
      errors.endDate = "End date must be after start date";
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  }
  function openCreate() {
    setForm({ label: "", startDate: "", endDate: "" });
    setFormErrors({});
    dispatch(clearError());
    setCreateOpen(true);
  }
  async function handleCreate() {
    if (!validateForm()) return;
    setSaving(true);
    const result = await dispatch(createAcademicYear(form));
    setSaving(false);
    if (createAcademicYear.fulfilled.match(result)) setCreateOpen(false);
  }
  function openEdit(year) {
    setSelected(year);
    setForm({
      label: year.label,
      startDate: year.startDate,
      endDate: year.endDate,
    });
    setFormErrors({});
    dispatch(clearError());
    setEditOpen(true);
  }
  async function handleUpdate() {
    if (!validateForm()) return;
    setSaving(true);
    const result = await dispatch(
      updateAcademicYear({ academicYearId: selected.academicYearId, ...form }),
    );
    setSaving(false);
    if (updateAcademicYear.fulfilled.match(result)) setEditOpen(false);
  }
  function openStatus(year) {
    setSelected(year);
    setInlineError(null);
    dispatch(clearError());
    setStatusOpen(true);
  }
  async function handleStatusChange() {
    const newStatus = selected.status === "active" ? "inactive" : "active";
    setSaving(true);
    setInlineError(null);
    const result = await dispatch(
      changeAcademicYearStatus({
        academicYearId: selected.academicYearId,
        status: newStatus,
      }),
    );
    setSaving(false);
    if (changeAcademicYearStatus.fulfilled.match(result)) {
      setStatusOpen(false);
    } else {
      setInlineError(result.payload?.errorType || "default");
    }
  }
  const columns = [
    { key: "label", label: "Academic year", width: "1fr" },
    {
      key: "startDate",
      label: "Start date",
      width: "1fr",
      render: (v) => <span className="f-mono text-xs">{formatDate(v)}</span>,
    },
    {
      key: "endDate",
      label: "End date",
      width: "1fr",
      render: (v) => <span className="f-mono text-xs">{formatDate(v)}</span>,
    },
    {
      key: "status",
      label: "Status",
      width: "100px",
      render: (v) => <StatusChip status={v} />,
    },
    {
      key: "_actions",
      label: "",
      width: "160px",
      render: (_, row) =>
        can("academic_year.update") ? (
          <div className="flex gap-2">
            <Button size="sm" variant="ghost" onClick={() => openEdit(row)}>
              Edit
            </Button>
            <Button size="sm" variant="ghost" onClick={() => openStatus(row)}>
              {row.status === "active" ? "Deactivate" : "Activate"}
            </Button>
          </div>
        ) : null,
    },
  ];
  if (fetchStatus === "idle" || fetchStatus === "loading") {
    return (
      <div>
        <PageHeader title="Academic years" subtitle="Loading…" />
        <LoadingSkeleton columns="1fr 1fr 1fr 100px 160px" rows={4} />
      </div>
    );
  }
  if (fetchStatus === "failed" && !error?.includes("Conflict")) {
    return (
      <div>
        <PageHeader title="Academic years" />
        <ErrorState
          errorType={error}
          onRetry={() => dispatch(fetchAcademicYears())}
        />
      </div>
    );
  }
  return (
    <div>
      <PageHeader
        title="Academic years"
        subtitle="One active year at a time — backend enforced"
        action={
          can("academic_year.create") && (
            <Button variant="primary" onClick={openCreate}>
              Create academic year
            </Button>
          )
        }
      />
      {activeYear ? (
        <div
          className="relative p-5 mb-6"
          style={{ background: C.ink, color: C.paper }}
        >
          <Bracket color={C.brass} />
          <div className="f-sans text-xs mb-2" style={{ color: "#D9C48C" }}>
            CURRENT ACTIVE YEAR
          </div>
          <div className="f-serif text-2xl mb-1">{activeYear.label}</div>
          <div className="f-mono text-xs" style={{ opacity: 0.6 }}>
            {formatDate(activeYear.startDate)} →{" "}
            {formatDate(activeYear.endDate)}
          </div>
        </div>
      ) : (
        <div
          className="p-4 mb-6 f-sans text-sm"
          style={{
            background: "#FDF3E7",
            color: C.amber,
            borderLeft: `3px solid ${C.amber}`,
          }}
        >
          No active academic year — classes, attendance and assessments require
          one.
        </div>
      )}
      {years.length === 0 ? (
        <EmptyState
          title="No academic years"
          description="Create the first academic year to get started."
          action={
            can("academic_year.create") ? "Create academic year" : undefined
          }
          onAction={can("academic_year.create") ? openCreate : undefined}
        />
      ) : (
        <LedgerTable
          columns={columns}
          rows={years.map((y) => ({ ...y, id: y.academicYearId }))}
        />
      )}
      <Modal
        open={createOpen}
        title="Create academic year"
        onClose={() => setCreateOpen(false)}
      >
        <FormSection title="Year details">
          <Input
            label="Label"
            placeholder="e.g. 2026–27"
            value={form.label}
            onChange={(e) => setForm((f) => ({ ...f, label: e.target.value }))}
            error={formErrors.label}
            hint="Human-readable identifier shown across the system"
          />
          <div
            className="grid gap-4"
            style={{ gridTemplateColumns: "1fr 1fr" }}
          >
            <Input
              label="Start date"
              type="date"
              value={form.startDate}
              onChange={(e) =>
                setForm((f) => ({ ...f, startDate: e.target.value }))
              }
              error={formErrors.startDate}
            />
            <Input
              label="End date"
              type="date"
              value={form.endDate}
              onChange={(e) =>
                setForm((f) => ({ ...f, endDate: e.target.value }))
              }
              error={formErrors.endDate}
            />
          </div>
        </FormSection>
        <div
          className="f-sans text-xs px-3 py-2.5 mb-4"
          style={{
            background: C.paperDeep,
            color: C.inkSoft,
            borderLeft: `3px solid ${C.line}`,
          }}
        >
          New academic years are created as inactive. Activate when ready.
        </div>
        <div
          className="flex justify-end gap-3 pt-4"
          style={{ borderTop: `1px solid ${C.line}` }}
        >
          <Button variant="secondary" onClick={() => setCreateOpen(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleCreate} disabled={saving}>
            {saving ? "Creating…" : "Create year"}
          </Button>
        </div>
      </Modal>
      <Modal
        open={editOpen}
        title="Edit academic year"
        onClose={() => setEditOpen(false)}
      >
        <FormSection title="Year details">
          <Input
            label="Label"
            placeholder="e.g. 2026–27"
            value={form.label}
            onChange={(e) => setForm((f) => ({ ...f, label: e.target.value }))}
            error={formErrors.label}
          />
          <div
            className="grid gap-4"
            style={{ gridTemplateColumns: "1fr 1fr" }}
          >
            <Input
              label="Start date"
              type="date"
              value={form.startDate}
              onChange={(e) =>
                setForm((f) => ({ ...f, startDate: e.target.value }))
              }
              error={formErrors.startDate}
            />
            <Input
              label="End date"
              type="date"
              value={form.endDate}
              onChange={(e) =>
                setForm((f) => ({ ...f, endDate: e.target.value }))
              }
              error={formErrors.endDate}
            />
          </div>
        </FormSection>
        <div
          className="flex justify-end gap-3 pt-4"
          style={{ borderTop: `1px solid ${C.line}` }}
        >
          <Button variant="secondary" onClick={() => setEditOpen(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleUpdate} disabled={saving}>
            {saving ? "Saving…" : "Save changes"}
          </Button>
        </div>
      </Modal>
      <Modal
        open={statusOpen}
        title={
          selected?.status === "active"
            ? "Deactivate academic year"
            : "Activate academic year"
        }
        onClose={() => {
          setStatusOpen(false);
          setInlineError(null);
        }}
        width={420}
      >
        {selected && (
          <>
            {inlineError && (
              <div
                className="f-sans text-xs px-3 py-2.5 mb-4"
                style={{
                  background: "#F5EAEA",
                  color: C.oxblood,
                  borderLeft: `3px solid ${C.oxblood}`,
                }}
              >
                {getErrorMessage(inlineError)}
              </div>
            )}
            <div className="f-sans text-sm mb-2" style={{ color: C.ink }}>
              <span className="font-medium">{selected.label}</span>
            </div>
            <div
              className="f-sans text-sm mb-6"
              style={{ color: C.inkSoft, lineHeight: 1.6 }}
            >
              {selected.status === "active"
                ? "Deactivating this year will affect all classes, attendance, and assessments linked to it. Are you sure?"
                : activeYear
                  ? `"${activeYear.label}" is currently active. Activating this year will be rejected — deactivate the current year first.`
                  : "Activating this year will make it the system-wide current academic year."}
            </div>
            <div
              className="flex justify-end gap-3 pt-4"
              style={{ borderTop: `1px solid ${C.line}` }}
            >
              <Button
                variant="secondary"
                onClick={() => {
                  setStatusOpen(false);
                  setInlineError(null);
                }}
              >
                Cancel
              </Button>
              <Button
                variant={selected.status === "active" ? "danger" : "primary"}
                onClick={handleStatusChange}
                disabled={saving}
              >
                {saving
                  ? "Saving…"
                  : selected.status === "active"
                    ? "Yes, deactivate"
                    : "Activate"}
              </Button>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}
