import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchAssessments,
  createAssessment,
  updateAssessment,
  changeAssessmentStatus,
  clearError,
  selectAssessmentsList,
  selectAssessmentsStatus,
  selectAssessmentsError,
} from "../../store/slices/assessmentsSlice";
import {
  fetchClasses,
  selectClassesList,
} from "../../store/slices/classesSlice";
import {
  fetchSubjects,
  selectSubjectsList,
} from "../../store/slices/subjectsSlice";
import {
  fetchAcademicYears,
  selectAcademicYearsList,
  selectActiveAcademicYear,
} from "../../store/slices/academicYearsSlice";
import { usePermission } from "../../hooks/usePermission";
import { C } from "../../src/components/ui/token";
import { PageHeader } from "../../src/components/ui/PageHeader";
import { Button } from "../../src/components/ui/Button";
import { FilterChips } from "../../src/components/ui/FilterChips";
import { LedgerTable } from "../../src/components/ui/LedgerTable";
import { Pagination } from "../../src/components/ui/Pagination";
import { Modal } from "../../src/components/ui/Modal";
import { FormSection } from "../../src/components/ui/FormSection";
import { Input } from "../../src/components/ui/Input";
import { Select } from "../../src/components/ui/Select";
import { LoadingSkeleton } from "../../src/components/ui/LoadingSkeleton";
import { ErrorState } from "../../src/components/ui/ErrorState";
import { EmptyState } from "../../src/components/ui/EmptyState";
const PAGE_SIZE = 8;
const TYPE_LABELS = {
  unit_test: "Unit Test",
  mid_term: "Mid-Term",
  final_exam: "Final Exam",
  assignment: "Assignment",
  other: "Other",
};
const STATUS_FILTERS = [
  { value: "all", label: "All" },
  { value: "scheduled", label: "Scheduled" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
];
const TYPE_OPTIONS = Object.entries(TYPE_LABELS).map(([value, label]) => ({
  value,
  label,
}));
function LifecycleBadge({ status }) {
  const map = {
    scheduled: { color: C.amber, label: "Scheduled" },
    completed: { color: C.green, label: "Completed" },
    cancelled: { color: C.oxblood, label: "Cancelled" },
  };
  const s = map[status] || map.scheduled;
  return (
    <span
      className="f-sans text-xs px-2 py-0.5"
      style={{ color: s.color, background: `${s.color}14`, borderRadius: 2 }}
    >
      {s.label}
    </span>
  );
}
export function AssessmentsPage() {
  const dispatch = useDispatch();
  const can = usePermission();
  const assessments = useSelector(selectAssessmentsList);
  const classes = useSelector(selectClassesList);
  const subjects = useSelector(selectSubjectsList);
  const years = useSelector(selectAcademicYearsList);
  const activeYear = useSelector(selectActiveAcademicYear);
  const fetchStatus = useSelector(selectAssessmentsStatus);
  const error = useSelector(selectAssessmentsError);
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [newStatus, setNewStatus] = useState("");
  const [saving, setSaving] = useState(false);
  const [inlineError, setInlineError] = useState(null);
  const emptyForm = {
    title: "",
    assessmentType: "",
    assessmentDate: "",
    maximumMark: "",
    classId: "",
    subjectId: "",
    academicYearId: "",
  };
  const [form, setForm] = useState(emptyForm);
  const [formErrors, setFormErrors] = useState({});

  useEffect(() => {
    if (fetchStatus === "idle") dispatch(fetchAssessments());
    dispatch(fetchClasses());
    dispatch(fetchSubjects());
    dispatch(fetchAcademicYears());
  }, [dispatch, fetchStatus]);
  const filtered = assessments.filter(
    (a) => statusFilter === "all" || a.status === statusFilter,
  );
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const classOptions = classes
    .filter((c) => c.status === "active")
    .map((c) => ({ value: c.classId, label: c.name }));
  const subjectOptions = subjects
    .filter((s) => s.status === "active")
    .map((s) => ({
      value: s.subjectId,
      label: s.subjectCode ? `${s.name} (${s.subjectCode})` : s.name,
    }));
  const yearOptions = years.map((y) => ({
    value: y.academicYearId,
    label: y.label + (y.status === "active" ? " (active)" : ""),
  }));
  function validateForm() {
    const errors = {};
    if (!form.title.trim()) errors.title = "Title is required";
    if (!form.assessmentType) errors.assessmentType = "Type is required";
    if (!form.assessmentDate) errors.assessmentDate = "Date is required";
    if (
      !form.maximumMark ||
      isNaN(Number(form.maximumMark)) ||
      Number(form.maximumMark) <= 0
    )
      errors.maximumMark = "Valid maximum mark is required";
    if (!form.classId) errors.classId = "Class is required";
    if (!form.subjectId) errors.subjectId = "Subject is required";
    if (!form.academicYearId)
      errors.academicYearId = "Academic year is required";
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  }
  function openCreate() {
    setForm({ ...emptyForm, academicYearId: activeYear?.academicYearId || "" });
    setFormErrors({});
    dispatch(clearError());
    setCreateOpen(true);
  }
  async function handleCreate() {
    if (!validateForm()) return;
    const cls = classes.find((c) => c.classId === form.classId);
    const subject = subjects.find((s) => s.subjectId === form.subjectId);
    const year = years.find((y) => y.academicYearId === form.academicYearId);
    setSaving(true);
    const result = await dispatch(
      createAssessment({
        ...form,
        maximumMark: Number(form.maximumMark),
        className: cls?.name || "",
        subjectCode: subject?.subjectCode || "",
        subjectName: subject?.name || "",
        academicYearLabel: year?.label || "",
      }),
    );
    setSaving(false);
    if (createAssessment.fulfilled.match(result)) setCreateOpen(false);
  }
  function openEdit(a) {
    setSelected(a);
    setForm({
      title: a.title,
      assessmentType: a.assessmentType,
      assessmentDate: a.assessmentDate,
      maximumMark: String(a.maximumMark),
      classId: a.classId,
      subjectId: a.subjectId,
      academicYearId: a.academicYearId,
    });
    setFormErrors({});
    dispatch(clearError());
    setEditOpen(true);
  }
  async function handleUpdate() {
    if (!validateForm()) return;
    const cls = classes.find((c) => c.classId === form.classId);
    const subject = subjects.find((s) => s.subjectId === form.subjectId);
    const year = years.find((y) => y.academicYearId === form.academicYearId);
    setSaving(true);
    const result = await dispatch(
      updateAssessment({
        assessmentId: selected.assessmentId,
        ...form,
        maximumMark: Number(form.maximumMark),
        className: cls?.name || selected.className,
        subjectCode: subject?.subjectCode || selected.subjectCode || "",
        subjectName: subject?.name || selected.subjectName,
        academicYearLabel: year?.label || selected.academicYearLabel,
      }),
    );
    setSaving(false);
    if (updateAssessment.fulfilled.match(result)) setEditOpen(false);
  }
  function openStatusChange(assessment, targetStatus) {
    setSelected(assessment);
    setNewStatus(targetStatus);
    setInlineError(null);
    dispatch(clearError());
    setStatusOpen(true);
  }
  async function handleStatusChange() {
    setSaving(true);
    setInlineError(null);
    const result = await dispatch(
      changeAssessmentStatus({
        assessmentId: selected.assessmentId,
        status: newStatus,
      }),
    );
    setSaving(false);
    if (changeAssessmentStatus.fulfilled.match(result)) {
      setStatusOpen(false);
    } else {
      setInlineError(result.payload?.errorType || "default");
    }
  }
  const columns = [
    {
      key: "title",
      label: "Assessment",
      width: "1.8fr",
      render: (v, row) => (
        <div>
          <button
            className="f-sans text-sm font-medium text-left"
            style={{
              color: C.brass,
              background: "none",
              border: "none",
              cursor: "pointer",
            }}
            onClick={() => {
              setSelected(row);
              setDetailOpen(true);
            }}
          >
            {v}
          </button>
          <div className="f-sans text-xs mt-0.5" style={{ color: C.inkSoft }}>
            {row.className} · {row.subjectName}
          </div>
        </div>
      ),
    },
    {
      key: "assessmentType",
      label: "Type",
      width: "120px",
      render: (v) => (
        <span className="f-sans text-xs">{TYPE_LABELS[v] || v}</span>
      ),
    },
    {
      key: "assessmentDate",
      label: "Date",
      width: "110px",
      render: (v) => (
        <span className="f-mono text-xs">
          {v ? new Date(v).toLocaleDateString() : "—"}
        </span>
      ),
    },
    {
      key: "maximumMark",
      label: "Max marks",
      width: "100px",
      render: (v) => <span className="f-mono text-xs">{v}</span>,
    },
    {
      key: "status",
      label: "Status",
      width: "110px",
      render: (v) => <LifecycleBadge status={v} />,
    },
    {
      key: "_actions",
      label: "",
      width: "220px",
      render: (_, row) => {
        const isScheduled = row.status === "scheduled";
        const isCompleted = row.status === "completed";
        return (
          <div className="flex gap-1.5 flex-wrap">
            {can("marks.update") && isScheduled && (
              <Button size="sm" variant="ghost" onClick={() => openEdit(row)}>
                Edit
              </Button>
            )}
            {can("marks.update") && isScheduled && (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => openStatusChange(row, "completed")}
              >
                Complete
              </Button>
            )}
            {can("marks.update") && isScheduled && (
              <Button
                size="sm"
                variant="danger"
                onClick={() => openStatusChange(row, "cancelled")}
              >
                Cancel
              </Button>
            )}
            {isCompleted && (
              <Button
                size="sm"
                variant="brass"
                onClick={() => {
                  setSelected(row);
                  setDetailOpen(true);
                }}
              >
                Marks
              </Button>
            )}
          </div>
        );
      },
    },
  ];
  if (fetchStatus === "idle" || fetchStatus === "loading") {
    return (
      <div>
        <PageHeader title="Assessments" subtitle="Loading…" />
        <LoadingSkeleton
          columns="1.8fr 120px 110px 100px 110px 220px"
          rows={5}
        />
      </div>
    );
  }
  if (fetchStatus === "failed") {
    return (
      <div>
        <PageHeader title="Assessments" />
        <ErrorState
          errorType={error}
          onRetry={() => dispatch(fetchAssessments())}
        />
      </div>
    );
  }
  return (
    <div>
      <PageHeader
        title="Assessments"
        subtitle="Scheduled → Completed (marks open) or Cancelled — no reverse"
        action={
          can("marks.create") && (
            <Button variant="primary" onClick={openCreate}>
              Create assessment
            </Button>
          )
        }
      />
      <div
        className="flex items-center gap-2 f-mono text-xs mb-4 px-3 py-2"
        style={{
          background: "#F6F5F0",
          border: `1px solid ${C.line}`,
          width: "fit-content",
        }}
      >
        <span style={{ color: C.amber }}>SCHEDULED</span>
        <span style={{ color: C.line }}>→</span>
        <span style={{ color: C.green }}>COMPLETED</span>
        <span style={{ color: C.line }}>·</span>
        <span style={{ color: C.amber }}>SCHEDULED</span>
        <span style={{ color: C.line }}>→</span>
        <span style={{ color: C.oxblood }}>CANCELLED</span>
        <span style={{ color: C.line }}>· no reverse</span>
      </div>
      <div className="mb-4">
        <FilterChips
          options={STATUS_FILTERS}
          active={statusFilter}
          onChange={(v) => {
            setStatusFilter(v);
            setPage(1);
          }}
        />
      </div>
      {paginated.length === 0 ? (
        <EmptyState
          title="No assessments found"
          description="Create an assessment to get started."
          action={can("marks.create") ? "Create assessment" : undefined}
          onAction={can("marks.create") ? openCreate : undefined}
        />
      ) : (
        <>
          <LedgerTable
            columns={columns}
            rows={paginated.map((a) => ({ ...a, id: a.assessmentId }))}
          />
          <Pagination
            page={page}
            totalPages={totalPages}
            total={filtered.length}
            pageSize={PAGE_SIZE}
            onChange={setPage}
          />
        </>
      )}
      <Modal
        open={createOpen}
        title="Create assessment"
        onClose={() => setCreateOpen(false)}
        width={520}
      >
        <FormSection title="Assessment details">
          <Input
            label="Title"
            placeholder="e.g. Unit Test 1 — Mechanics"
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            error={formErrors.title}
          />
          <div
            className="grid gap-4"
            style={{ gridTemplateColumns: "1fr 1fr" }}
          >
            <Select
              label="Type"
              value={form.assessmentType}
              onChange={(e) =>
                setForm((f) => ({ ...f, assessmentType: e.target.value }))
              }
              options={TYPE_OPTIONS}
              error={formErrors.assessmentType}
            />
            <Input
              label="Maximum marks"
              type="number"
              placeholder="e.g. 50"
              value={form.maximumMark}
              onChange={(e) =>
                setForm((f) => ({ ...f, maximumMark: e.target.value }))
              }
              error={formErrors.maximumMark}
            />
          </div>
          <Input
            label="Assessment date"
            type="date"
            value={form.assessmentDate}
            onChange={(e) =>
              setForm((f) => ({ ...f, assessmentDate: e.target.value }))
            }
            error={formErrors.assessmentDate}
          />
        </FormSection>
        <FormSection title="Scope">
          <Select
            label="Class"
            value={form.classId}
            onChange={(e) =>
              setForm((f) => ({ ...f, classId: e.target.value }))
            }
            options={classOptions}
            error={formErrors.classId}
          />
          <Select
            label="Subject"
            value={form.subjectId}
            onChange={(e) =>
              setForm((f) => ({ ...f, subjectId: e.target.value }))
            }
            options={subjectOptions}
            error={formErrors.subjectId}
          />
          <Select
            label="Academic year"
            value={form.academicYearId}
            onChange={(e) =>
              setForm((f) => ({ ...f, academicYearId: e.target.value }))
            }
            options={yearOptions}
            error={formErrors.academicYearId}
          />
        </FormSection>
        <div
          className="f-sans text-xs px-3 py-2.5 mb-4"
          style={{
            background: C.paperDeep,
            color: C.inkSoft,
            borderLeft: `3px solid ${C.line}`,
          }}
        >
          Assessment is created as Scheduled. Marks can only be recorded after
          it is marked Completed.
        </div>
        <div
          className="flex justify-end gap-3 pt-4"
          style={{ borderTop: `1px solid ${C.line}` }}
        >
          <Button variant="secondary" onClick={() => setCreateOpen(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleCreate} disabled={saving}>
            {saving ? "Creating…" : "Create assessment"}
          </Button>
        </div>
      </Modal>
      <Modal
        open={editOpen}
        title="Edit assessment"
        onClose={() => setEditOpen(false)}
        width={520}
      >
        <div
          className="f-sans text-xs px-3 py-2.5 mb-4"
          style={{
            background: "#FDF3E7",
            color: C.amber,
            borderLeft: `3px solid ${C.amber}`,
          }}
        >
          Editing is only available while the assessment is Scheduled.
        </div>
        <FormSection title="Assessment details">
          <Input
            label="Title"
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            error={formErrors.title}
          />
          <div
            className="grid gap-4"
            style={{ gridTemplateColumns: "1fr 1fr" }}
          >
            <Select
              label="Type"
              value={form.assessmentType}
              onChange={(e) =>
                setForm((f) => ({ ...f, assessmentType: e.target.value }))
              }
              options={TYPE_OPTIONS}
              error={formErrors.assessmentType}
            />
            <Input
              label="Maximum marks"
              type="number"
              value={form.maximumMark}
              onChange={(e) =>
                setForm((f) => ({ ...f, maximumMark: e.target.value }))
              }
              error={formErrors.maximumMark}
            />
          </div>
          <Input
            label="Assessment date"
            type="date"
            value={form.assessmentDate}
            onChange={(e) =>
              setForm((f) => ({ ...f, assessmentDate: e.target.value }))
            }
            error={formErrors.assessmentDate}
          />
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
          newStatus === "completed"
            ? "Complete assessment"
            : "Cancel assessment"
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
                {inlineError === "BadRequest"
                  ? "Only scheduled assessments can be completed or cancelled."
                  : "Something went wrong."}
              </div>
            )}
            <div
              className="mb-4 p-3"
              style={{ background: C.paperDeep, border: `1px solid ${C.line}` }}
            >
              <div className="f-sans text-sm font-medium">{selected.title}</div>
              <div
                className="f-sans text-xs mt-0.5"
                style={{ color: C.inkSoft }}
              >
                {selected.className} · {selected.subjectName} ·{" "}
                {TYPE_LABELS[selected.assessmentType]}
              </div>
            </div>
            <div
              className="f-sans text-sm mb-6"
              style={{ color: C.inkSoft, lineHeight: 1.6 }}
            >
              {newStatus === "completed"
                ? "Marking as Completed will allow marks to be recorded. This action cannot be reversed."
                : "Cancelling this assessment will prevent any marks from being recorded. This action cannot be reversed."}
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
                variant={newStatus === "completed" ? "primary" : "danger"}
                onClick={handleStatusChange}
                disabled={saving}
              >
                {saving
                  ? "Saving…"
                  : newStatus === "completed"
                    ? "Yes, mark as completed"
                    : "Yes, cancel assessment"}
              </Button>
            </div>
          </>
        )}
      </Modal>
      <Modal
        open={detailOpen}
        title={selected?.title || "Assessment"}
        onClose={() => setDetailOpen(false)}
        width={480}
      >
        {selected && (
          <FormSection>
            {[
              { label: "Class", value: selected.className },
              {
                label: "Subject",
                value: selected.subjectCode
                  ? `${selected.subjectName} (${selected.subjectCode})`
                  : selected.subjectName,
              },
              { label: "Academic year", value: selected.academicYearLabel },
              { label: "Type", value: TYPE_LABELS[selected.assessmentType] },
              {
                label: "Date",
                value: selected.assessmentDate
                  ? new Date(selected.assessmentDate).toLocaleDateString()
                  : "—",
                mono: true,
              },
              {
                label: "Maximum marks",
                value: String(selected.maximumMark),
                mono: true,
              },
            ].map((row) => (
              <div
                key={row.label}
                className="grid"
                style={{ gridTemplateColumns: "150px 1fr" }}
              >
                <span className="f-sans text-xs" style={{ color: C.inkSoft }}>
                  {row.label}
                </span>
                <span className={`text-sm ${row.mono ? "f-mono" : "f-sans"}`}>
                  {row.value}
                </span>
              </div>
            ))}
            <div className="grid" style={{ gridTemplateColumns: "150px 1fr" }}>
              <span className="f-sans text-xs" style={{ color: C.inkSoft }}>
                Status
              </span>
              <LifecycleBadge status={selected.status} />
            </div>
            {selected.status === "completed" && (
              <div
                className="mt-4 p-3 f-sans text-sm"
                style={{
                  background: "#EAF3EE",
                  color: C.green,
                  borderLeft: `3px solid ${C.green}`,
                }}
              >
                This assessment is completed. Marks entry will be available once
                MarkService is built.
              </div>
            )}
            {selected.status === "cancelled" && (
              <div
                className="mt-4 p-3 f-sans text-sm"
                style={{
                  background: "#F5EAEA",
                  color: C.oxblood,
                  borderLeft: `3px solid ${C.oxblood}`,
                }}
              >
                This assessment was cancelled. No marks can be recorded.
              </div>
            )}
          </FormSection>
        )}
      </Modal>
    </div>
  );
}
