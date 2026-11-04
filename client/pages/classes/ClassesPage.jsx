import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchClasses,
  createClass,
  updateClass,
  changeClassStatus,
  clearError,
  selectClassesList,
  selectClassesStatus,
  selectClassesError,
} from "../../store/slices/classesSlice";
import {
  fetchDepartments,
  selectDepartmentsList,
  selectDepartmentsStatus,
} from "../../store/slices/departmentsSlice";
import {
  fetchAcademicYears,
  selectAcademicYearsList,
  selectAcademicYearsStatus,
  selectActiveAcademicYear,
} from "../../store/slices/academicYearsSlice";
import { addToast } from "../../store/slices/toastSlice";
import { describeError } from "../../services/errorType";
import { usePermission } from "../../hooks/usePermission";
import { useListLoader } from "../../hooks/listLoader";
import { C } from "../../src/components/ui/token";
import { PageHeader } from "../../src/components/ui/PageHeader";
import { Button } from "../../src/components/ui/Button";
import { StatusChip } from "../../src/components/ui/StatusChip";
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

const CLASS_CODE_RE = /^[A-Z]{2,4}[-_]?\d{3,4}([-_]?[A-Z0-9]{1,4})?$/;
const PAGE_SIZE = 8;
const STATUS_FILTERS = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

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

export function ClassesPage() {
  const dispatch = useDispatch();
  const can = usePermission();
  const canCreate = can("class.create");
  const classes = useSelector(selectClassesList);
  const departments = useSelector(selectDepartmentsList);
  const departmentsStatus = useSelector(selectDepartmentsStatus);
  const years = useSelector(selectAcademicYearsList);
  const yearsStatus = useSelector(selectAcademicYearsStatus);
  const activeYear = useSelector(selectActiveAcademicYear);
  const fetchStatus = useSelector(selectClassesStatus);
  const error = useSelector(selectClassesError);

  const [statusFilter, setStatusFilter] = useState("all");
  const [yearFilter, setYearFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: "",
    classCode: "",
    departmentName: "",
    academicYear: "",
  });
  const [formErrors, setFormErrors] = useState({});
  const [formError, setFormError] = useState(null);

  useListLoader(fetchClasses, fetchStatus);

  useEffect(() => {
    if (!canCreate) return;
    if (departmentsStatus === "idle") dispatch(fetchDepartments());
    if (yearsStatus === "idle") dispatch(fetchAcademicYears());
  }, [dispatch, canCreate, departmentsStatus, yearsStatus]);

  const yearFilterOptions = useMemo(() => {
    const labels = [...new Set(classes.map((c) => c.academicYearLabel))]
      .sort()
      .reverse();
    return [
      { value: "all", label: "All years" },
      ...labels.map((l) => ({ value: l, label: l })),
    ];
  }, [classes]);

  const filtered = classes.filter((c) => {
    if (statusFilter !== "all" && c.status !== statusFilter) return false;
    if (yearFilter !== "all" && c.academicYearLabel !== yearFilter)
      return false;
    return true;
  });
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function onFilterChange(setter) {
    return (val) => {
      setter(val);
      setPage(1);
    };
  }

  function openCreate() {
    setForm({
      name: "",
      classCode: "",
      departmentName: "",
      academicYear: activeYear?.label || "",
    });
    setFormErrors({});
    setFormError(null);
    dispatch(clearError());
    setCreateOpen(true);
  }

  function validateForm(checkAll) {
    const errors = {};
    if (!form.name.trim()) errors.name = "Class name is required";
    if (checkAll) {
      if (!form.classCode.trim()) errors.classCode = "Class code is required";
      else if (!CLASS_CODE_RE.test(form.classCode.trim()))
        errors.classCode =
          "Use 2–4 letters, 3–4 digits and an optional suffix, for example CS-101A";
      if (!form.departmentName)
        errors.departmentName = "Department is required";
      if (!form.academicYear) errors.academicYear = "Academic year is required";
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  }

  function explain(rejection, action) {
    if (rejection?.errorType === "Conflict") {
      if (action === "create") {
        const code = form.classCode.trim();
        const name = form.name.trim().toLowerCase();
        if (classes.some((c) => c.classCode === code))
          return `A class with the code ${code} already exists.`;
        if (
          classes.some(
            (c) =>
              c.academicYearLabel === form.academicYear &&
              c.departmentName === form.departmentName &&
              c.name.toLowerCase() === name,
          )
        )
          return "This department already has a class with this name in that academic year.";
        return "This conflicts with an existing class (the code, or the name within this department and year, is already used).";
      }
      if (action === "update")
        return "This department already has a class with this name in that academic year.";
    }
    return describeError(rejection);
  }

  async function handleCreate() {
    if (!validateForm(true)) return;
    setSaving(true);
    setFormError(null);
    const result = await dispatch(
      createClass({
        academicYear: form.academicYear,
        departmentName: form.departmentName,
        classCode: form.classCode.trim(),
        name: form.name.trim(),
      }),
    );
    setSaving(false);
    if (createClass.fulfilled.match(result)) {
      setCreateOpen(false);
      dispatch(addToast({ type: "success", message: "Class created." }));
    } else setFormError(explain(result.payload, "create"));
  }

  function openEdit(cls) {
    setSelected(cls);
    setForm({
      name: cls.name,
      classCode: cls.classCode,
      departmentName: cls.departmentName,
      academicYear: cls.academicYearLabel,
    });
    setFormErrors({});
    setFormError(null);
    setEditOpen(true);
  }

  async function handleUpdate() {
    if (!validateForm(false)) return;
    setSaving(true);
    setFormError(null);
    const result = await dispatch(
      updateClass({
        academicYear: selected.academicYearLabel,
        departmentName: selected.departmentName,
        className: selected.name,
        name: form.name.trim(),
      }),
    );
    setSaving(false);
    if (updateClass.fulfilled.match(result)) {
      setEditOpen(false);
      dispatch(addToast({ type: "success", message: "Class updated." }));
    } else setFormError(explain(result.payload, "update"));
  }

  function openStatus(cls) {
    setSelected(cls);
    setFormError(null);
    setStatusOpen(true);
  }

  async function handleStatusChange() {
    const newStatus = selected.status === "active" ? "inactive" : "active";
    setSaving(true);
    setFormError(null);
    const result = await dispatch(
      changeClassStatus({
        academicYear: selected.academicYearLabel,
        departmentName: selected.departmentName,
        className: selected.name,
        status: newStatus,
      }),
    );
    setSaving(false);
    if (changeClassStatus.fulfilled.match(result)) {
      setStatusOpen(false);
      dispatch(
        addToast({
          type: "success",
          message: `Class ${newStatus === "active" ? "activated" : "deactivated"}.`,
        }),
      );
    } else setFormError(explain(result.payload, "status"));
  }

  const columns = [
    {
      key: "classCode",
      label: "Code",
      width: "110px",
      render: (v) => <span className="f-mono text-xs">{v}</span>,
    },
    { key: "name", label: "Class name", width: "1.2fr" },
    { key: "departmentName", label: "Department", width: "1fr" },
    {
      key: "academicYearLabel",
      label: "Academic year",
      width: "130px",
      render: (v) => <span className="f-mono text-xs">{v}</span>,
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
      width: "140px",
      render: (_, row) =>
        can("class.update") ? (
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

  const deptOptions = departments
    .filter((d) => d.status === "active")
    .map((d) => ({ value: d.name, label: d.name }));
  const yearOptions = years
    .filter((y) => y.status === "active")
    .map((y) => ({ value: y.label, label: `${y.label} (active)` }));

  if (fetchStatus === "idle" || fetchStatus === "loading") {
    return (
      <div>
        <PageHeader title="Classes" subtitle="Loading classes…" />
        <LoadingSkeleton columns="110px 1.2fr 1fr 130px 100px 140px" rows={5} />
      </div>
    );
  }
  if (fetchStatus === "failed") {
    return (
      <div>
        <PageHeader title="Classes" />
        <ErrorState
          errorType={error}
          onRetry={() => dispatch(fetchClasses())}
        />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Classes"
        subtitle="Each class belongs to one department and one academic year"
        action={
          canCreate && (
            <Button variant="primary" onClick={openCreate}>
              Create class
            </Button>
          )
        }
      />

      <div className="flex flex-wrap gap-6 mb-4">
        <FilterChips
          options={STATUS_FILTERS}
          active={statusFilter}
          onChange={onFilterChange(setStatusFilter)}
        />
        <FilterChips
          options={yearFilterOptions}
          active={yearFilter}
          onChange={onFilterChange(setYearFilter)}
        />
      </div>

      {paginated.length === 0 ? (
        <EmptyState
          title="No classes found"
          description="Try adjusting the filters or create a new class."
          action={canCreate ? "Create class" : undefined}
          onAction={canCreate ? openCreate : undefined}
        />
      ) : (
        <>
          <LedgerTable
            columns={columns}
            rows={paginated.map((c) => ({ ...c, id: c.classId }))}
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
        title="Create class"
        onClose={() => setCreateOpen(false)}
      >
        {formError && <Banner>{formError}</Banner>}
        <FormSection title="Class details">
          <Input
            label="Class name"
            placeholder="e.g. First Year A"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            error={formErrors.name}
          />
          <Input
            label="Class code"
            placeholder="e.g. CS-101A"
            value={form.classCode}
            onChange={(e) =>
              setForm((f) => ({
                ...f,
                classCode: e.target.value.toUpperCase(),
              }))
            }
            error={formErrors.classCode}
            hint="Letters, digits and an optional suffix. It cannot be changed later."
          />
        </FormSection>
        <FormSection title="Scope">
          <Select
            label="Department"
            value={form.departmentName}
            onChange={(e) =>
              setForm((f) => ({ ...f, departmentName: e.target.value }))
            }
            options={deptOptions}
            error={formErrors.departmentName}
            hint={
              deptOptions.length === 0
                ? "No active department yet. Create one on the Departments page."
                : undefined
            }
          />
          <Select
            label="Academic year"
            value={form.academicYear}
            onChange={(e) =>
              setForm((f) => ({ ...f, academicYear: e.target.value }))
            }
            options={yearOptions}
            error={formErrors.academicYear}
            hint={
              yearOptions.length === 0
                ? "No academic year is active. Activate one on the Academic years page."
                : "Classes can only be created in the active academic year."
            }
          />
        </FormSection>
        <div
          className="flex justify-end gap-3 pt-4"
          style={{ borderTop: `1px solid ${C.line}` }}
        >
          <Button variant="secondary" onClick={() => setCreateOpen(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleCreate} disabled={saving}>
            {saving ? "Creating…" : "Create class"}
          </Button>
        </div>
      </Modal>
      <Modal
        open={editOpen}
        title="Edit class"
        onClose={() => setEditOpen(false)}
      >
        {formError && <Banner>{formError}</Banner>}
        <FormSection title="Class details">
          <Input
            label="Class name"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            error={formErrors.name}
          />
          <Input label="Class code" value={form.classCode} disabled />
          <Input label="Department" value={form.departmentName} disabled />
          <Input
            label="Academic year"
            value={form.academicYear}
            disabled
            hint="Only the name can be changed."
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
          selected?.status === "active" ? "Deactivate class" : "Activate class"
        }
        onClose={() => setStatusOpen(false)}
        width={420}
      >
        {selected && (
          <>
            {formError && <Banner>{formError}</Banner>}
            <div
              className="f-sans text-sm mb-6"
              style={{ color: C.inkSoft, lineHeight: 1.6 }}
            >
              {selected.status === "active"
                ? `Deactivating "${selected.name}" (${selected.academicYearLabel}) will affect enrollments, assessments and attendance for this class. Continue?`
                : `Reactivating "${selected.name}" (${selected.academicYearLabel}) will restore it. Continue?`}
            </div>
            <div
              className="flex justify-end gap-3 pt-4"
              style={{ borderTop: `1px solid ${C.line}` }}
            >
              <Button variant="secondary" onClick={() => setStatusOpen(false)}>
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
                    : "Yes, activate"}
              </Button>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}
