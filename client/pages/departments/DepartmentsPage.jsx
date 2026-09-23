import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchDepartments,
  fetchHodUsers,
  createDepartment,
  updateDepartment,
  changeDepartmentStatus,
  assignHod,
  changeHod,
  removeHod,
  clearError,
  selectDepartmentsList,
  selectHodUsers,
  selectDepartmentsStatus,
  selectDepartmentsError,
} from "../../store/slices/departmentsSlice";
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
export function DepartmentsPage() {
  const dispatch = useDispatch();
  const can = usePermission();
  const departments = useSelector(selectDepartmentsList);
  const hodUsers = useSelector(selectHodUsers);
  const fetchStatus = useSelector(selectDepartmentsStatus);
  const error = useSelector(selectDepartmentsError);
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const [hodOpen, setHodOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: "", departmentCode: "" });
  const [formErrors, setFormErrors] = useState({});
  const [hodUserId, setHodUserId] = useState("");
  useEffect(() => {
    if (fetchStatus === "idle") {
      dispatch(fetchDepartments());
      dispatch(fetchHodUsers());
    }
  }, [dispatch, fetchStatus]);
  const filtered = departments.filter((d) => {
    if (statusFilter !== "all" && d.status !== statusFilter) return false;
    return true;
  });
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  function openCreate() {
    setForm({ name: "", departmentCode: "" });
    setFormErrors({});
    dispatch(clearError());
    setCreateOpen(true);
  }
  function validateForm() {
    const errors = {};
    if (!form.name.trim()) errors.name = "Department name is required";
    if (!form.departmentCode.trim())
      errors.departmentCode = "Department code is required";
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  }
  async function handleCreate() {
    if (!validateForm()) return;
    setSaving(true);
    const result = await dispatch(createDepartment(form));
    setSaving(false);
    if (createDepartment.fulfilled.match(result)) setCreateOpen(false);
  }
  function openEdit(dept) {
    setSelected(dept);
    setForm({ name: dept.name, departmentCode: dept.departmentCode });
    setFormErrors({});
    dispatch(clearError());
    setEditOpen(true);
  }
  async function handleUpdate() {
    if (!validateForm()) return;
    setSaving(true);
    const result = await dispatch(
      updateDepartment({ departmentId: selected.departmentId, ...form }),
    );
    setSaving(false);
    if (updateDepartment.fulfilled.match(result)) setEditOpen(false);
  }
  function openStatus(dept) {
    setSelected(dept);
    dispatch(clearError());
    setStatusOpen(true);
  }
  async function handleStatusChange() {
    const newStatus = selected.status === "active" ? "inactive" : "active";
    setSaving(true);
    const result = await dispatch(
      changeDepartmentStatus({
        departmentId: selected.departmentId,
        status: newStatus,
      }),
    );
    setSaving(false);
    if (changeDepartmentStatus.fulfilled.match(result)) setStatusOpen(false);
  }
  function openHod(dept) {
    setSelected(dept);
    setHodUserId(dept.hodUserId || "");
    dispatch(clearError());
    setHodOpen(true);
  }
  async function handleHodSave() {
    if (!selected) return;
    setSaving(true);
    let result;
    if (!selected.hodUserId && hodUserId) {
      result = await dispatch(
        assignHod({ departmentId: selected.departmentId, hodUserId }),
      );
    } else if (
      selected.hodUserId &&
      hodUserId &&
      hodUserId !== selected.hodUserId
    ) {
      result = await dispatch(
        changeHod({ departmentId: selected.departmentId, hodUserId }),
      );
    } else if (selected.hodUserId && !hodUserId) {
      result = await dispatch(
        removeHod({ departmentId: selected.departmentId }),
      );
    } else {
      setHodOpen(false);
      setSaving(false);
      return;
    }
    setSaving(false);
    if (
      assignHod.fulfilled.match(result) ||
      changeHod.fulfilled.match(result) ||
      removeHod.fulfilled.match(result)
    )
      setHodOpen(false);
  }
  function HodCell({ dept }) {
    if (!dept.hodUserId) {
      return (
        <span className="f-sans text-xs" style={{ color: C.amber }}>
          Not assigned
        </span>
      );
    }
    return (
      <div>
        <div className="f-sans text-xs font-medium">{dept.hodName}</div>
        <div className="f-mono text-xs" style={{ color: C.inkSoft }}>
          {dept.hodUserId}
        </div>
      </div>
    );
  }
  const columns = [
    {
      key: "departmentCode",
      label: "Code",
      width: "100px",
      render: (v) => <span className="f-mono text-xs">{v}</span>,
    },
    { key: "name", label: "Department name", width: "1.6fr" },
    {
      key: "_hod",
      label: "Head of Department",
      width: "1.4fr",
      render: (_, row) => <HodCell dept={row} />,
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
      width: "200px",
      render: (_, row) =>
        can("department.update") ? (
          <div className="flex gap-2 flex-wrap">
            <Button size="sm" variant="ghost" onClick={() => openEdit(row)}>
              Edit
            </Button>
            <Button size="sm" variant="ghost" onClick={() => openHod(row)}>
              {row.hodUserId ? "Change HOD" : "Assign HOD"}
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
        <PageHeader title="Departments" subtitle="Loading departments…" />
        <LoadingSkeleton columns="100px 1.6fr 1.4fr 100px 200px" rows={5} />
      </div>
    );
  }
  if (fetchStatus === "failed") {
    return (
      <div>
        <PageHeader title="Departments" />
        <ErrorState
          errorType={error}
          onRetry={() => dispatch(fetchDepartments())}
        />
      </div>
    );
  }
  return (
    <div>
      <PageHeader
        title="Departments"
        subtitle="Academic departments and HOD assignments"
        action={
          can("department.create") && (
            <Button variant="primary" onClick={openCreate}>
              Create department
            </Button>
          )
        }
      />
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
          title="No departments found"
          description="Create the first department to get started."
          action={can("department.create") ? "Create department" : undefined}
          onAction={can("department.create") ? openCreate : undefined}
        />
      ) : (
        <>
          <LedgerTable
            columns={columns}
            rows={paginated.map((d) => ({ ...d, id: d.departmentId }))}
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
        title="Create department"
        onClose={() => setCreateOpen(false)}
      >
        <FormSection title="Department details">
          <Input
            label="Department name"
            placeholder="e.g. Computer Science"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            error={formErrors.name}
          />
          <Input
            label="Department code"
            placeholder="e.g. CS"
            value={form.departmentCode}
            onChange={(e) =>
              setForm((f) => ({
                ...f,
                departmentCode: e.target.value.toUpperCase(),
              }))
            }
            error={formErrors.departmentCode}
            hint="Short uppercase identifier — cannot be changed after creation"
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
          HOD can be assigned separately after the department is created.
        </div>
        <div
          className="flex justify-end gap-3 pt-4"
          style={{ borderTop: `1px solid ${C.line}` }}
        >
          <Button variant="secondary" onClick={() => setCreateOpen(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleCreate} disabled={saving}>
            {saving ? "Creating…" : "Create department"}
          </Button>
        </div>
      </Modal>
      <Modal
        open={editOpen}
        title="Edit department"
        onClose={() => setEditOpen(false)}
      >
        <FormSection title="Department details">
          <Input
            label="Department name"
            placeholder="e.g. Computer Science"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            error={formErrors.name}
          />
          <Input
            label="Department code"
            placeholder="e.g. CS"
            value={form.departmentCode}
            onChange={(e) =>
              setForm((f) => ({
                ...f,
                departmentCode: e.target.value.toUpperCase(),
              }))
            }
            error={formErrors.departmentCode}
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
          To change the HOD, use the "Change HOD" action on the department list.
        </div>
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
        open={hodOpen}
        title={selected?.hodUserId ? "Change HOD" : "Assign HOD"}
        onClose={() => setHodOpen(false)}
        width={420}
      >
        {selected && (
          <>
            <div
              className="mb-5 p-3"
              style={{ background: C.paperDeep, border: `1px solid ${C.line}` }}
            >
              <div className="f-sans text-xs mb-1" style={{ color: C.inkSoft }}>
                Department
              </div>
              <div className="f-sans text-sm font-medium">{selected.name}</div>
              <div className="f-sans text-xs mt-2" style={{ color: C.inkSoft }}>
                Current HOD
              </div>
              <div
                className="f-sans text-sm mt-0.5"
                style={{ color: selected.hodUserId ? C.ink : C.amber }}
              >
                {selected.hodName || "Not assigned"}
              </div>
            </div>
            <FormSection>
              <Select
                label={
                  selected.hodUserId ? "Select new HOD" : "Select HOD to assign"
                }
                value={hodUserId}
                onChange={(e) => setHodUserId(e.target.value)}
                options={hodUsers.map((u) => ({
                  value: u.userId,
                  label: `${u.name} · ${u.institutionalId}`,
                }))}
                hint="Only users with the HOD role are listed"
              />
            </FormSection>
            {selected.hodUserId && (
              <div className="mt-2 mb-4">
                <button
                  onClick={() => setHodUserId("")}
                  className="f-sans text-xs"
                  style={{
                    color: hodUserId === "" ? C.oxblood : C.inkSoft,
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    textDecoration: hodUserId === "" ? "underline" : "none",
                  }}
                >
                  {hodUserId === ""
                    ? "✓ Will remove current HOD"
                    : "Remove current HOD instead"}
                </button>
              </div>
            )}
            <div
              className="flex justify-end gap-3 pt-4"
              style={{ borderTop: `1px solid ${C.line}` }}
            >
              <Button variant="secondary" onClick={() => setHodOpen(false)}>
                Cancel
              </Button>
              <Button
                variant={
                  hodUserId === "" && selected.hodUserId ? "danger" : "primary"
                }
                onClick={handleHodSave}
                disabled={saving}
              >
                {saving
                  ? "Saving…"
                  : hodUserId === "" && selected.hodUserId
                    ? "Remove HOD"
                    : selected.hodUserId
                      ? "Change HOD"
                      : "Assign HOD"}
              </Button>
            </div>
          </>
        )}
      </Modal>
      <Modal
        open={statusOpen}
        title={
          selected?.status === "active"
            ? "Deactivate department"
            : "Activate department"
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
                ? `Deactivating "${selected.name}" will make it unavailable across the system. Continue?`
                : `Reactivating "${selected.name}" will restore its availability. Continue?`}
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
