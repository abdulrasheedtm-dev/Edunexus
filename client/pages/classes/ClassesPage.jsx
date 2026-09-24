import { useEffect, useState } from "react";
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
} from "../../store/slices/departmentsSlice";
import {
  fetchAcademicYears,
  selectAcademicYearsList,
  selectActiveAcademicYear,
} from "../../store/slices/academicYearsSlice";
import { usePermission } from "../../hooks/usePermission";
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
const PAGE_SIZE = 8;
const STATUS_FILTERS = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];
export function ClassesPage() {
  const dispatch = useDispatch();
  const can = usePermission();
  const classes = useSelector(selectClassesList);
  const departments = useSelector(selectDepartmentsList);
  const years = useSelector(selectAcademicYearsList);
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
    departmentId: "",
    academicYearId: "",
  });
  const [formErrors, setFormErrors] = useState({});
  useEffect(() => {
    if (fetchStatus === "idle") dispatch(fetchClasses());
  }, [dispatch, fetchStatus]);

  useEffect(() => {
    dispatch(fetchDepartments());
    dispatch(fetchAcademicYears());
  }, [dispatch]);
  const yearFilterOptions = [
    { value: "all", label: "All years" },
    ...years.map((y) => ({ value: y.academicYearId, label: y.label })),
  ];
  const filtered = classes.filter((c) => {
    if (statusFilter !== "all" && c.status !== statusFilter) return false;
    if (yearFilter !== "all" && c.academicYearId !== yearFilter) return false;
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
      departmentId: "",
      academicYearId: activeYear?.academicYearId || "",
    });
    setFormErrors({});
    dispatch(clearError());
    setCreateOpen(true);
  }
  function validateForm() {
    const errors = {};
    if (!form.name.trim()) errors.name = "Class name is required";
    if (!form.classCode.trim()) errors.classCode = "Class code is required";
    if (!form.departmentId) errors.departmentId = "Department is required";
    if (!form.academicYearId)
      errors.academicYearId = "Academic year is required";
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  }
  async function handleCreate() {
    if (!validateForm()) return;
    const dept = departments.find((d) => d.departmentId === form.departmentId);
    const year = years.find((y) => y.academicYearId === form.academicYearId);
    setSaving(true);
    const result = await dispatch(
      createClass({
        ...form,
        departmentName: dept?.name || "",
        academicYearLabel: year?.label || "",
      }),
    );
    setSaving(false);
    if (createClass.fulfilled.match(result)) setCreateOpen(false);
  }
  function openEdit(cls) {
    setSelected(cls);
    setForm({
      name: cls.name,
      classCode: cls.classCode,
      departmentId: cls.departmentId,
      academicYearId: cls.academicYearId,
    });
    setFormErrors({});
    dispatch(clearError());
    setEditOpen(true);
  }
  async function handleUpdate() {
    if (!validateForm()) return;
    const dept = departments.find((d) => d.departmentId === form.departmentId);
    const year = years.find((y) => y.academicYearId === form.academicYearId);
    setSaving(true);
    const result = await dispatch(
      updateClass({
        classId: selected.classId,
        ...form,
        departmentName: dept?.name || selected.departmentName,
        academicYearLabel: year?.label || selected.academicYearLabel,
      }),
    );
    setSaving(false);
    if (updateClass.fulfilled.match(result)) setEditOpen(false);
  }
  function openStatus(cls) {
    setSelected(cls);
    dispatch(clearError());
    setStatusOpen(true);
  }
  async function handleStatusChange() {
    const newStatus = selected.status === "active" ? "inactive" : "active";
    setSaving(true);
    const result = await dispatch(
      changeClassStatus({ classId: selected.classId, status: newStatus }),
    );
    setSaving(false);
    if (changeClassStatus.fulfilled.match(result)) setStatusOpen(false);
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
    { key: "academicYearLabel", label: "Academic year", width: "120px" },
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
    .map((d) => ({ value: d.departmentId, label: d.name }));
  const yearOptions = years.map((y) => ({
    value: y.academicYearId,
    label: y.label + (y.status === "active" ? " (active)" : ""),
  }));
  if (fetchStatus === "idle" || fetchStatus === "loading") {
    return (
      <div>
        <PageHeader title="Classes" subtitle="Loading classes…" />
        <LoadingSkeleton columns="110px 1.2fr 1fr 120px 100px 140px" rows={5} />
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
        subtitle="Scoped to department and academic year"
        action={
          can("class.create") && (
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
          action={can("class.create") ? "Create class" : undefined}
          onAction={can("class.create") ? openCreate : undefined}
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
        <FormSection title="Class details">
          <Input
            label="Class name"
            placeholder="e.g. Grade 11-A"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            error={formErrors.name}
          />
          <Input
            label="Class code"
            placeholder="e.g. CS-11A"
            value={form.classCode}
            onChange={(e) =>
              setForm((f) => ({
                ...f,
                classCode: e.target.value.toUpperCase(),
              }))
            }
            error={formErrors.classCode}
            hint="Short uppercase identifier"
          />
        </FormSection>
        <FormSection title="Scope">
          <Select
            label="Department"
            value={form.departmentId}
            onChange={(e) =>
              setForm((f) => ({ ...f, departmentId: e.target.value }))
            }
            options={deptOptions}
            error={formErrors.departmentId}
          />
          <Select
            label="Academic year"
            value={form.academicYearId}
            onChange={(e) =>
              setForm((f) => ({ ...f, academicYearId: e.target.value }))
            }
            options={yearOptions}
            error={formErrors.academicYearId}
            hint="Active year pre-selected — class is scoped to this year"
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
        <FormSection title="Class details">
          <Input
            label="Class name"
            placeholder="e.g. Grade 11-A"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            error={formErrors.name}
          />
          <Input
            label="Class code"
            placeholder="e.g. CS-11A"
            value={form.classCode}
            onChange={(e) =>
              setForm((f) => ({
                ...f,
                classCode: e.target.value.toUpperCase(),
              }))
            }
            error={formErrors.classCode}
          />
        </FormSection>
        <FormSection title="Scope">
          <Select
            label="Department"
            value={form.departmentId}
            onChange={(e) =>
              setForm((f) => ({ ...f, departmentId: e.target.value }))
            }
            options={deptOptions}
            error={formErrors.departmentId}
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
        width={400}
      >
        {selected && (
          <>
            <div
              className="f-sans text-sm mb-6"
              style={{ color: C.inkSoft, lineHeight: 1.6 }}
            >
              {selected.status === "active"
                ? `Deactivating "${selected.name}" will affect student enrollments and attendance linked to it. Continue?`
                : `Activating "${selected.name}" will restore it across the system. Continue?`}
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
