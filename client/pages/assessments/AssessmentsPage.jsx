import { useEffect, useMemo, useState } from "react";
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
import { selectRole, selectUser } from "../../store/slices/authSlice";
import {
  fetchClasses,
  selectClassesList,
  selectClassesStatus,
} from "../../store/slices/classesSlice";
import {
  fetchSubjects,
  selectSubjectsList,
  selectSubjectsStatus,
} from "../../store/slices/subjectsSlice";
import {
  fetchDepartments,
  selectDepartmentsList,
  selectDepartmentsStatus,
} from "../../store/slices/departmentsSlice";
import {
  fetchDepartmentSubjects,
  selectDepartmentSubjects,
} from "../../store/slices/departmentsubjectsslice";
import {
  fetchAcademicYears,
  selectAcademicYearsList,
  selectAcademicYearsStatus,
  selectActiveAcademicYear,
} from "../../store/slices/academicYearsSlice";
import {
  fetchTeacherAssignments,
  selectTeacherAssignments,
} from "../../store/slices/teachersSlice";
import { addToast } from "../../store/slices/toastSlice";
import { describeError } from "../../services/errorType";
import { formatDate } from "../../services/format";
import { usePermission } from "../../hooks/usePermission";
import { useListLoader } from "../../hooks/listLoader";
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
  unit_test: "Unit test",
  mid_term: "Mid-term",
  final_exam: "Final exam",
  assignment: "Assignment",
  other: "Other",
};
const TYPE_OPTIONS = Object.entries(TYPE_LABELS).map(([value, label]) => ({
  value,
  label,
}));
const STATUS_LABELS = {
  scheduled: "Scheduled",
  completed: "Completed",
  cancelled: "Cancelled",
};
const STATUS_FILTERS = [
  { value: "all", label: "All" },
  ...Object.entries(STATUS_LABELS).map(([value, label]) => ({ value, label })),
];
const EMPTY_FORM = {
  academicYear: "",
  classId: "",
  subjectCode: "",
  title: "",
  assessmentType: "",
  assessmentDate: "",
  maximumMark: "",
};

function LifecycleBadge({ status }) {
  const map = {
    scheduled: { color: C.amber, label: "Scheduled" },
    completed: { color: C.green, label: "Completed" },
    cancelled: { color: C.oxblood, label: "Cancelled" },
  };
  const m = map[status] || { color: C.inkSoft, label: status };
  return (
    <span
      className="f-sans text-xs px-2 py-0.5"
      style={{ color: m.color, background: `${m.color}14`, borderRadius: 2 }}
    >
      {m.label}
    </span>
  );
}

function Banner({ children }) {
  return (
    <div
      className="f-sans text-xs px-3 py-2.5 mb-4"
      style={{
        background: "#F5EAEA",
        color: C.oxblood,
        borderLeft: `3px solid ${C.oxblood}`,
      }}
    >
      {children}
    </div>
  );
}

export function AssessmentsPage() {
  const dispatch = useDispatch();
  const can = usePermission();
  const canCreate = can("assessment.create");
  const canUpdate = can("assessment.update");
  const role = useSelector(selectRole);
  const user = useSelector(selectUser);
  const isTeacher = role === "teacher";

  const assessments = useSelector(selectAssessmentsList);
  const fetchStatus = useSelector(selectAssessmentsStatus);
  const error = useSelector(selectAssessmentsError);
  const classes = useSelector(selectClassesList);
  const subjects = useSelector(selectSubjectsList);
  const departments = useSelector(selectDepartmentsList);
  const years = useSelector(selectAcademicYearsList);
  const activeYear = useSelector(selectActiveAcademicYear);
  const classesStatus = useSelector(selectClassesStatus);
  const subjectsStatus = useSelector(selectSubjectsStatus);
  const departmentsStatus = useSelector(selectDepartmentsStatus);
  const yearsStatus = useSelector(selectAcademicYearsStatus);
  const assignments = useSelector(
    selectTeacherAssignments(isTeacher ? user?.institutionalId || "" : ""),
  );

  const [statusFilter, setStatusFilter] = useState("all");
  const [yearFilter, setYearFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [newStatus, setNewStatus] = useState("");
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [formError, setFormError] = useState(null);

  useListLoader(fetchAssessments, fetchStatus);

  useEffect(() => {
    if (!canCreate) return;
    if (classesStatus === "idle") dispatch(fetchClasses());
    if (subjectsStatus === "idle") dispatch(fetchSubjects());
    if (yearsStatus === "idle") dispatch(fetchAcademicYears());
    if (!isTeacher && departmentsStatus === "idle")
      dispatch(fetchDepartments());
  }, [
    dispatch,
    canCreate,
    isTeacher,
    classesStatus,
    subjectsStatus,
    yearsStatus,
    departmentsStatus,
  ]);

  useEffect(() => {
    if (canCreate && isTeacher && user?.institutionalId)
      dispatch(fetchTeacherAssignments(user.institutionalId));
  }, [dispatch, canCreate, isTeacher, user?.institutionalId]);

  const activeAssignments = useMemo(
    () => assignments.filter((a) => a.status === "active"),
    [assignments],
  );

  const formClass = classes.find((c) => c.classId === form.classId) || null;
  const formDeptCode =
    departments.find((d) => d.name === formClass?.departmentName)
      ?.departmentCode || "";
  const linkedSubjects = useSelector(selectDepartmentSubjects(formDeptCode));
  useEffect(() => {
    if (createOpen && !isTeacher && formDeptCode)
      dispatch(fetchDepartmentSubjects(formDeptCode));
  }, [dispatch, createOpen, isTeacher, formDeptCode]);

  const classOptions = useMemo(() => {
    const inYear = classes.filter(
      (c) => c.status === "active" && c.academicYearLabel === form.academicYear,
    );
    if (isTeacher) {
      const assigned = new Set(
        activeAssignments
          .filter((a) => a.academicYear === form.academicYear)
          .map((a) => a.className),
      );
      return inYear.filter((c) => assigned.has(c.name));
    }
    return inYear;
  }, [classes, form.academicYear, isTeacher, activeAssignments]);

  const subjectOptions = useMemo(() => {
    if (!formClass) return [];
    if (isTeacher) {
      const names = new Set(
        activeAssignments
          .filter(
            (a) =>
              a.academicYear === form.academicYear &&
              a.className === formClass.name,
          )
          .map((a) => a.subjectName),
      );
      return subjects.filter((s) => s.status === "active" && names.has(s.name));
    }
    const codes = new Set(
      linkedSubjects
        .filter((l) => l.status === "active")
        .map((l) => l.subjectCode),
    );
    return subjects.filter(
      (s) => s.status === "active" && codes.has(s.subjectCode),
    );
  }, [
    formClass,
    isTeacher,
    activeAssignments,
    form.academicYear,
    subjects,
    linkedSubjects,
  ]);

  const yearFilterOptions = useMemo(() => {
    const labels = [...new Set(assessments.map((a) => a.academicYear))]
      .sort()
      .reverse();
    return [
      { value: "all", label: "All years" },
      ...labels.map((l) => ({ value: l, label: l })),
    ];
  }, [assessments]);

  const filtered = assessments.filter((a) => {
    if (statusFilter !== "all" && a.status !== statusFilter) return false;
    if (yearFilter !== "all" && a.academicYear !== yearFilter) return false;
    return true;
  });
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function yearRange(label) {
    const y = years.find((x) => x.label === label);
    return y ? { start: y.startDate, end: y.endDate } : null;
  }

  function validateForm(isCreate) {
    const errors = {};
    if (isCreate) {
      if (!form.academicYear) errors.academicYear = "Academic year is required";
      if (!form.classId) errors.classId = "Class is required";
      if (!form.subjectCode) errors.subjectCode = "Subject is required";
    }
    if (!form.title.trim()) errors.title = "Title is required";
    if (!form.assessmentType) errors.assessmentType = "Type is required";
    if (!form.assessmentDate) errors.assessmentDate = "Date is required";
    else {
      const range = yearRange(
        isCreate ? form.academicYear : selected.academicYear,
      );
      if (
        range &&
        (form.assessmentDate < range.start || form.assessmentDate > range.end)
      )
        errors.assessmentDate = `The date must fall inside the academic year (${formatDate(range.start)} to ${formatDate(range.end)})`;
    }
    const mark = Number(form.maximumMark);
    if (!form.maximumMark || !Number.isInteger(mark) || mark <= 0)
      errors.maximumMark = "Enter a whole number greater than 0";
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  }

  function explain(rejection, action, keyParts) {
    if (rejection?.errorType === "Conflict" && keyParts) {
      const dup = assessments.find(
        (a) =>
          a.academicYear === keyParts.academicYear &&
          a.className === keyParts.className &&
          a.subjectCode === keyParts.subjectCode &&
          a.title === keyParts.title &&
          a.assessmentDate === keyParts.assessmentDate &&
          !(action === "update" && a.assessmentId === selected?.assessmentId),
      );
      if (dup)
        return "An assessment with this title on this date already exists for this class and subject.";
    }
    return describeError(rejection, {
      Forbidden:
        "You can only manage assessments for the classes and subjects you are assigned to.",
    });
  }

  function openCreate() {
    setForm({ ...EMPTY_FORM, academicYear: activeYear?.label || "" });
    setFormErrors({});
    setFormError(null);
    dispatch(clearError());
    setCreateOpen(true);
  }

  async function handleCreate() {
    if (!validateForm(true)) return;
    setSaving(true);
    setFormError(null);
    const body = {
      className: formClass.name,
      subjectCode: form.subjectCode,
      academicYear: form.academicYear,
      title: form.title.trim(),
      assessmentType: form.assessmentType,
      assessmentDate: form.assessmentDate,
      maximumMark: Number(form.maximumMark),
    };
    const result = await dispatch(createAssessment(body));
    setSaving(false);
    if (createAssessment.fulfilled.match(result)) {
      setCreateOpen(false);
      dispatch(addToast({ type: "success", message: "Assessment created." }));
    } else setFormError(explain(result.payload, "create", body));
  }

  function openEdit(a) {
    if (a.status !== "scheduled") return;
    setSelected(a);
    setForm({
      ...EMPTY_FORM,
      title: a.title,
      assessmentType: a.assessmentType,
      assessmentDate: a.assessmentDate,
      maximumMark: String(a.maximumMark),
    });
    setFormErrors({});
    setFormError(null);
    setEditOpen(true);
  }

  async function handleUpdate() {
    if (!validateForm(false)) return;
    setSaving(true);
    setFormError(null);
    const body = {
      academicYear: selected.academicYear,
      className: selected.className,
      subjectCode: selected.subjectCode,
      oldTitle: selected.title,
      oldAssessmentDate: selected.assessmentDateRaw,
      title: form.title.trim(),
      assessmentType: form.assessmentType,
      assessmentDate: form.assessmentDate,
      maximumMark: Number(form.maximumMark),
    };
    const result = await dispatch(updateAssessment(body));
    setSaving(false);
    if (updateAssessment.fulfilled.match(result)) {
      setEditOpen(false);
      dispatch(addToast({ type: "success", message: "Assessment updated." }));
    } else
      setFormError(
        explain(result.payload, "update", {
          ...body,
          assessmentDate: form.assessmentDate,
          title: form.title.trim(),
        }),
      );
  }

  function openStatus(a) {
    if (a.status !== "scheduled") return;
    setSelected(a);
    setNewStatus("completed");
    setFormError(null);
    setStatusOpen(true);
  }

  async function handleStatusChange() {
    setSaving(true);
    setFormError(null);
    const result = await dispatch(
      changeAssessmentStatus({
        academicYear: selected.academicYear,
        className: selected.className,
        subjectCode: selected.subjectCode,
        oldTitle: selected.title,
        oldAssessmentDate: selected.assessmentDateRaw,
        status: newStatus,
      }),
    );
    setSaving(false);
    if (changeAssessmentStatus.fulfilled.match(result)) {
      setStatusOpen(false);
      dispatch(
        addToast({
          type: "success",
          message: `Assessment marked ${STATUS_LABELS[newStatus].toLowerCase()}.`,
        }),
      );
    } else {
      setFormError(
        describeError(result.payload, {
          Conflict:
            "This assessment's status can no longer be changed. It may already be completed or cancelled. Reload the page.",
          Forbidden:
            "You can only manage assessments for the classes and subjects you are assigned to.",
        }),
      );
    }
  }

  const columns = [
    {
      key: "title",
      label: "Assessment",
      width: "1.6fr",
      render: (v, row) => (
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
      ),
    },
    {
      key: "className",
      label: "Class and subject",
      width: "1.4fr",
      render: (v, row) => (
        <span className="f-sans text-xs">
          {v} · {row.subjectName}
        </span>
      ),
    },
    {
      key: "assessmentType",
      label: "Type",
      width: "110px",
      render: (v) => (
        <span className="f-sans text-xs">{TYPE_LABELS[v] || v}</span>
      ),
    },
    {
      key: "assessmentDate",
      label: "Date",
      width: "120px",
      render: (v) => <span className="f-mono text-xs">{formatDate(v)}</span>,
    },
    {
      key: "maximumMark",
      label: "Max marks",
      width: "90px",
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
      width: "250px",
      render: (_, row) =>
        canUpdate ? (
          <div className="flex gap-2">
            {row.status === "scheduled" ? (
              <>
                <Button size="sm" variant="ghost" onClick={() => openEdit(row)}>
                  Edit
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => openStatus(row)}
                >
                  Complete or cancel
                </Button>
              </>
            ) : (
              <span className="f-sans text-xs" style={{ color: C.inkSoft }}>
                Locked
              </span>
            )}
          </div>
        ) : null,
    },
  ];

  if (fetchStatus === "idle" || fetchStatus === "loading") {
    return (
      <div>
        <PageHeader title="Assessments" subtitle="Loading assessments…" />
        <LoadingSkeleton
          columns="1.6fr 1.4fr 110px 120px 90px 110px 250px"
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

  const range = yearRange(
    createOpen ? form.academicYear : selected?.academicYear,
  );
  const dateHint = range
    ? `Between ${formatDate(range.start)} and ${formatDate(range.end)}`
    : undefined;

  const detailFields = (
    <>
      <Input
        label="Title"
        placeholder="e.g. Unit Test 1"
        value={form.title}
        onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
        error={formErrors.title}
      />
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
        label="Date"
        type="date"
        value={form.assessmentDate}
        onChange={(e) =>
          setForm((f) => ({ ...f, assessmentDate: e.target.value }))
        }
        error={formErrors.assessmentDate}
        hint={dateHint}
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
        hint="A whole number greater than 0"
      />
    </>
  );

  return (
    <div>
      <PageHeader
        title="Assessments"
        subtitle="Tests, exams and assignments. Marks are entered once an assessment is completed."
        action={
          canCreate && (
            <Button variant="primary" onClick={openCreate}>
              Create assessment
            </Button>
          )
        }
      />

      <div className="flex flex-wrap gap-6 mb-4">
        <FilterChips
          options={STATUS_FILTERS}
          active={statusFilter}
          onChange={(v) => {
            setStatusFilter(v);
            setPage(1);
          }}
        />
        <FilterChips
          options={yearFilterOptions}
          active={yearFilter}
          onChange={(v) => {
            setYearFilter(v);
            setPage(1);
          }}
        />
      </div>

      {paginated.length === 0 ? (
        <EmptyState
          title="No assessments found"
          description="Try adjusting the filters or create a new assessment."
          action={canCreate ? "Create assessment" : undefined}
          onAction={canCreate ? openCreate : undefined}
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
        open={detailOpen}
        title={selected?.title || "Assessment"}
        onClose={() => setDetailOpen(false)}
        width={500}
      >
        {selected && (
          <FormSection>
            {[
              { label: "Class", value: selected.className, mono: false },
              {
                label: "Subject",
                value: `${selected.subjectName} (${selected.subjectCode})`,
                mono: false,
              },
              {
                label: "Academic year",
                value: selected.academicYear,
                mono: true,
              },
              {
                label: "Type",
                value:
                  TYPE_LABELS[selected.assessmentType] ||
                  selected.assessmentType,
                mono: false,
              },
              {
                label: "Date",
                value: formatDate(selected.assessmentDate),
                mono: true,
              },
              {
                label: "Maximum marks",
                value: selected.maximumMark,
                mono: true,
              },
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
            <div className="grid" style={{ gridTemplateColumns: "140px 1fr" }}>
              <span className="f-sans text-xs" style={{ color: C.inkSoft }}>
                Status
              </span>
              <LifecycleBadge status={selected.status} />
            </div>
          </FormSection>
        )}
      </Modal>

      <Modal
        open={createOpen}
        title="Create assessment"
        onClose={() => setCreateOpen(false)}
        width={500}
      >
        {formError && <Banner>{formError}</Banner>}
        <FormSection title="Where">
          <Select
            label="Academic year"
            value={form.academicYear}
            onChange={(e) =>
              setForm((f) => ({
                ...f,
                academicYear: e.target.value,
                classId: "",
                subjectCode: "",
              }))
            }
            options={years.map((y) => ({
              value: y.label,
              label: y.label + (y.status === "active" ? " (active)" : ""),
            }))}
            error={formErrors.academicYear}
          />
          <Select
            label="Class"
            value={form.classId}
            onChange={(e) =>
              setForm((f) => ({
                ...f,
                classId: e.target.value,
                subjectCode: "",
              }))
            }
            options={classOptions.map((c) => ({
              value: c.classId,
              label: `${c.name} · ${c.departmentName}`,
            }))}
            error={formErrors.classId}
            hint={
              !form.academicYear
                ? "Select an academic year first"
                : classOptions.length === 0
                  ? isTeacher
                    ? "You have no active assignment in this year."
                    : "No active class in this year."
                  : undefined
            }
          />
          <Select
            label="Subject"
            value={form.subjectCode}
            onChange={(e) =>
              setForm((f) => ({ ...f, subjectCode: e.target.value }))
            }
            options={subjectOptions.map((s) => ({
              value: s.subjectCode,
              label: `${s.name} (${s.subjectCode})`,
            }))}
            error={formErrors.subjectCode}
            hint={
              !form.classId
                ? "Select a class first"
                : subjectOptions.length === 0
                  ? isTeacher
                    ? "You are not assigned to any subject in this class."
                    : "No subject is linked to this class's department."
                  : undefined
            }
          />
        </FormSection>
        <FormSection title="Assessment">{detailFields}</FormSection>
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
        width={500}
      >
        {selected && (
          <>
            {formError && <Banner>{formError}</Banner>}
            <FormSection title="Fixed">
              <Input label="Class" value={selected.className} disabled />
              <Input
                label="Subject"
                value={`${selected.subjectName} (${selected.subjectCode})`}
                disabled
              />
              <Input
                label="Academic year"
                value={selected.academicYear}
                disabled
                hint="These cannot be changed."
              />
            </FormSection>
            <FormSection title="Assessment">{detailFields}</FormSection>
            <div
              className="flex justify-end gap-3 pt-4"
              style={{ borderTop: `1px solid ${C.line}` }}
            >
              <Button variant="secondary" onClick={() => setEditOpen(false)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                onClick={handleUpdate}
                disabled={saving}
              >
                {saving ? "Saving…" : "Save changes"}
              </Button>
            </div>
          </>
        )}
      </Modal>

      <Modal
        open={statusOpen}
        title="Complete or cancel assessment"
        onClose={() => setStatusOpen(false)}
        width={440}
      >
        {selected && (
          <>
            {formError && <Banner>{formError}</Banner>}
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
                {formatDate(selected.assessmentDate)}
              </div>
              <div className="mt-2">
                <LifecycleBadge status={selected.status} />
              </div>
            </div>
            <FormSection>
              <Select
                label="New status"
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
                options={[
                  { value: "completed", label: "Completed" },
                  { value: "cancelled", label: "Cancelled" },
                ]}
                hint={
                  newStatus === "completed"
                    ? "Marks can be entered once the assessment is completed."
                    : "No marks can be entered for a cancelled assessment."
                }
              />
            </FormSection>
            <div
              className="f-sans text-xs px-3 py-2.5 mb-4"
              style={{
                background: C.paperDeep,
                color: C.inkSoft,
                borderLeft: `3px solid ${C.amber}`,
              }}
            >
              This cannot be undone. A completed or cancelled assessment is
              final and its status cannot be changed again.
            </div>
            <div
              className="flex justify-end gap-3 pt-4"
              style={{ borderTop: `1px solid ${C.line}` }}
            >
              <Button variant="secondary" onClick={() => setStatusOpen(false)}>
                Cancel
              </Button>
              <Button
                variant={newStatus === "cancelled" ? "danger" : "primary"}
                onClick={handleStatusChange}
                disabled={saving || !newStatus}
              >
                {saving
                  ? "Saving…"
                  : newStatus === "cancelled"
                    ? "Yes, cancel it"
                    : "Yes, mark completed"}
              </Button>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}
