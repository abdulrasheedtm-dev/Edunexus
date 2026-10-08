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
import {
  fetchDepartmentSubjects,
  assignSubjectToDepartment,
  removeSubjectFromDepartment,
  selectDepartmentSubjects,
} from "../../store/slices/departmentsubjectsslice";
import {
  fetchSubjects,
  selectSubjectsList,
} from "../../store/slices/subjectsSlice";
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
function DepartmentSubjectsSection({ departmentId }) {
  const dispatch = useDispatch();
  const can = usePermission();
  const allSubjects = useSelector(selectSubjectsList);
  const assigned = useSelector(selectDepartmentSubjects(departmentId));
  const [assignOpen, setAssignOpen] = useState(false);
  const [subjectId, setSubjectId] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  useEffect(() => {
    dispatch(fetchDepartmentSubjects(departmentId));
    dispatch(fetchSubjects());
  }, [dispatch, departmentId]);
  const activeAssigned = assigned.filter((ds) => ds.status === "active");
  const assignedSubjectIds = new Set(activeAssigned.map((ds) => ds.subjectId));
  const availableSubjects = allSubjects.filter(
    (s) => s.status === "active" && !assignedSubjectIds.has(s.subjectId),
  );
  async function handleAssign() {
    if (!subjectId) return;
    const subject = allSubjects.find((s) => s.subjectId === subjectId);
    setSaving(true);
    setError(null);
    const result = await dispatch(
      assignSubjectToDepartment({
        departmentId,
        subjectId,
        subjectName: subject?.name || "",
        subjectCode: subject?.subjectCode || "",
      }),
    );
    setSaving(false);
    if (assignSubjectToDepartment.fulfilled.match(result)) {
      setAssignOpen(false);
      setSubjectId("");
    } else {
      setError(result.payload?.message || "Failed to assign subject.");
    }
  }
  async function handleRemove(ds) {
    setSaving(true);
    await dispatch(
      removeSubjectFromDepartment({
        departmentId,
        departmentSubjectId: ds.departmentSubjectId,
      }),
    );
    setSaving(false);
  }
  return (
    <div className="mt-5">
      <div className="flex items-center justify-between mb-2">
        <div className="f-sans text-xs" style={{ color: C.inkSoft }}>
          ASSIGNED SUBJECTS
        </div>
        {can("department.update") && availableSubjects.length > 0 && (
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              setSubjectId("");
              setError(null);
              setAssignOpen(true);
            }}
          >
            Assign subject
          </Button>
        )}
      </div>
      {activeAssigned.length === 0 ? (
        <div
          className="f-sans text-xs py-4 text-center"
          style={{ color: C.inkSoft, border: `1px solid ${C.line}` }}
        >
          No subjects assigned to this department
        </div>
      ) : (
        <div style={{ border: `1px solid ${C.line}` }}>
          <div
            className="grid text-xs px-4 py-2 f-sans"
            style={{
              gridTemplateColumns: "80px 1fr 80px",
              background: C.paperDeep,
              color: C.inkSoft,
              borderBottom: `1px solid ${C.line}`,
            }}
          >
            <div>Code</div>
            <div>Subject</div>
            <div></div>
          </div>
          {activeAssigned.map((ds, i) => (
            <div
              key={ds.departmentSubjectId}
              className="grid px-4 py-2.5 text-sm items-center"
              style={{
                gridTemplateColumns: "80px 1fr 80px",
                borderBottom:
                  i < activeAssigned.length - 1
                    ? `1px solid ${C.line}`
                    : "none",
              }}
            >
              <span className="f-mono text-xs">{ds.subjectCode}</span>
              <span className="f-sans text-xs">{ds.subjectName}</span>
              {can("department.update") && (
                <Button
                  size="sm"
                  variant="danger"
                  disabled={saving}
                  onClick={() => handleRemove(ds)}
                >
                  Remove
                </Button>
              )}
            </div>
          ))}
        </div>
      )}
      <Modal
        open={assignOpen}
        title="Assign subject to department"
        onClose={() => setAssignOpen(false)}
        width={400}
      >
        {error && (
          <div
            className="f-sans text-xs px-3 py-2.5 mb-4"
            style={{
              background: "#F5EAEA",
              color: C.oxblood,
              borderLeft: `3px solid ${C.oxblood}`,
            }}
          >
            {error}
          </div>
        )}
        <FormSection>
          <Select
            label="Subject"
            value={subjectId}
            onChange={(e) => setSubjectId(e.target.value)}
            options={availableSubjects.map((s) => ({
              value: s.subjectId,
              label: `${s.subjectCode} — ${s.name}`,
            }))}
            hint="Only active subjects not already assigned are listed"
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
          Subjects are institution-wide. Assigning one here links it to this
          department only.
        </div>
        <div
          className="flex justify-end gap-3 pt-4"
          style={{ borderTop: `1px solid ${C.line}` }}
        >
          <Button variant="secondary" onClick={() => setAssignOpen(false)}>
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleAssign}
            disabled={saving || !subjectId}
          >
            {saving ? "Assigning…" : "Assign subject"}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
export function DepartmentsPage() {
  const dispatch = useDispatch();
  const can = usePermission();
  const departments = useSelector(selectDepartmentsList);
  const hodUsers = useSelector(selectHodUsers);
  const fetchStatus = useSelector(selectDepartmentsStatus);
  const error = useSelector(selectDepartmentsError);
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [detailOpen, setDetailOpen] = useState(false);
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
  const filtered = departments.filter(
    (d) => statusFilter === "all" || d.status === statusFilter,
  );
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
    if (!dept.hodUserId)
      return (
        <span className="f-sans text-xs" style={{ color: C.amber }}>
          Not assigned
        </span>
      );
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
    {
      key: "name",
      label: "Department name",
      width: "1.4fr",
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
      width: "220px",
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
        <LoadingSkeleton columns="100px 1.4fr 1.4fr 100px 220px" rows={5} />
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
        subtitle="Academic departments, HOD assignments and subject links"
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
        open={detailOpen}
        title={selected?.name || "Department"}
        onClose={() => setDetailOpen(false)}
        width={540}
      >
        {selected && (
          <>
            <FormSection title="Department information">
              {[
                { label: "Department name", value: selected.name, mono: false },
                { label: "Code", value: selected.departmentCode, mono: true },
                {
                  label: "HOD",
                  value: selected.hodName || "Not assigned",
                  mono: false,
                },
              ].map((row) => (
                <div
                  key={row.label}
                  className="grid"
                  style={{ gridTemplateColumns: "160px 1fr" }}
                >
                  <span className="f-sans text-xs" style={{ color: C.inkSoft }}>
                    {row.label}
                  </span>
                  <span className={`text-sm ${row.mono ? "f-mono" : "f-sans"}`}>
                    {row.value}
                  </span>
                </div>
              ))}
              <div
                className="grid"
                style={{ gridTemplateColumns: "160px 1fr" }}
              >
                <span className="f-sans text-xs" style={{ color: C.inkSoft }}>
                  Status
                </span>
                <StatusChip status={selected.status} />
              </div>
            </FormSection>
            <DepartmentSubjectsSection departmentId={selected.departmentId} />
          </>
        )}
      </Modal>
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
            hint="Short uppercase identifier"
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
          HOD and subjects can be assigned after the department is created.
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
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            error={formErrors.name}
          />
          <Input
            label="Department code"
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
          To change HOD or subjects, use their dedicated actions.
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
