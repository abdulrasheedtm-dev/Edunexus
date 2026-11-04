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
  selectHodUsersStatus,
  selectDepartmentsStatus,
  selectDepartmentsError,
} from "../../store/slices/departmentsSlice";
import {
  fetchDepartmentSubjects,
  assignSubjectToDepartment,
  removeSubjectFromDepartment,
  selectDepartmentSubjects,
  selectDepartmentSubjectsStatus,
} from "../../store/slices/departmentsubjectsslice";
import {
  fetchSubjects,
  selectSubjectsList,
  selectSubjectsStatus,
} from "../../store/slices/subjectsSlice";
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

const DEPT_CODE_RE = /^[A-Z0-9]{2,6}$/;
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

function Note({ children }) {
  return (
    <div
      className="f-sans text-xs px-3 py-2.5 mb-4"
      style={{
        background: C.paperDeep,
        color: C.inkSoft,
        borderLeft: `3px solid ${C.line}`,
      }}
    >
      {children}
    </div>
  );
}

function DepartmentSubjectsSection({ department }) {
  const dispatch = useDispatch();
  const can = usePermission();
  const code = department.departmentCode;
  const allSubjects = useSelector(selectSubjectsList);
  const subjectsStatus = useSelector(selectSubjectsStatus);
  const linked = useSelector(selectDepartmentSubjects(code));
  const linkedStatus = useSelector(selectDepartmentSubjectsStatus(code));

  const [assignOpen, setAssignOpen] = useState(false);
  const [subjectCode, setSubjectCode] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    dispatch(fetchDepartmentSubjects(code));
  }, [dispatch, code]);

  useEffect(() => {
    if (can("department.update") && subjectsStatus === "idle")
      dispatch(fetchSubjects());
  }, [dispatch, subjectsStatus]);

  const activeLinks = linked.filter((l) => l.status === "active");
  const linkedCodes = new Set(activeLinks.map((l) => l.subjectCode));
  const available = allSubjects.filter(
    (s) => s.status === "active" && !linkedCodes.has(s.subjectCode),
  );
  const canEdit = can("department.update") && department.status === "active";

  async function handleAssign() {
    if (!subjectCode) return;
    setSaving(true);
    setError(null);
    const result = await dispatch(
      assignSubjectToDepartment({ departmentCode: code, subjectCode }),
    );
    setSaving(false);
    if (assignSubjectToDepartment.fulfilled.match(result)) {
      setAssignOpen(false);
      setSubjectCode("");
      dispatch(
        addToast({
          type: "success",
          message: "Subject linked to the department.",
        }),
      );
    } else {
      setError(describeError(result.payload));
    }
  }

  async function handleRemove(link) {
    setSaving(true);
    const result = await dispatch(
      removeSubjectFromDepartment({
        departmentCode: code,
        subjectCode: link.subjectCode,
      }),
    );
    setSaving(false);
    if (removeSubjectFromDepartment.fulfilled.match(result)) {
      dispatch(
        addToast({
          type: "success",
          message: `${link.subjectCode} removed from the department.`,
        }),
      );
    } else {
      dispatch(
        addToast({ type: "error", message: describeError(result.payload) }),
      );
    }
  }

  return (
    <div className="mt-5">
      <div className="flex items-center justify-between mb-2">
        <div className="f-sans text-xs" style={{ color: C.inkSoft }}>
          LINKED SUBJECTS
        </div>
        {canEdit && (
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              setSubjectCode("");
              setError(null);
              setAssignOpen(true);
            }}
          >
            Link subject
          </Button>
        )}
      </div>

      {linkedStatus === "loading" || linkedStatus === "idle" ? (
        <div
          className="f-sans text-xs py-4 text-center"
          style={{ color: C.inkSoft, border: `1px solid ${C.line}` }}
        >
          Loading subjects…
        </div>
      ) : linkedStatus === "failed" ? (
        <div
          className="f-sans text-xs py-4 text-center"
          style={{ color: C.oxblood, border: `1px solid ${C.line}` }}
        >
          Could not load this department's subjects.{" "}
          <button
            onClick={() => dispatch(fetchDepartmentSubjects(code))}
            style={{
              color: C.brass,
              background: "none",
              border: "none",
              cursor: "pointer",
            }}
          >
            Retry
          </button>
        </div>
      ) : activeLinks.length === 0 ? (
        <div
          className="f-sans text-xs py-4 text-center"
          style={{ color: C.inkSoft, border: `1px solid ${C.line}` }}
        >
          No subjects linked to this department
        </div>
      ) : (
        <div style={{ border: `1px solid ${C.line}` }}>
          <div
            className="grid text-xs px-4 py-2 f-sans"
            style={{
              gridTemplateColumns: "110px 1fr 90px",
              background: C.paperDeep,
              color: C.inkSoft,
              borderBottom: `1px solid ${C.line}`,
            }}
          >
            <div>Code</div>
            <div>Subject</div>
            <div></div>
          </div>
          {activeLinks.map((l, i) => (
            <div
              key={l.subjectCode}
              className="grid px-4 py-2.5 text-sm items-center"
              style={{
                gridTemplateColumns: "110px 1fr 90px",
                borderBottom:
                  i < activeLinks.length - 1 ? `1px solid ${C.line}` : "none",
              }}
            >
              <span className="f-mono text-xs">{l.subjectCode}</span>
              <span className="f-sans text-xs">{l.subjectName}</span>
              {canEdit && (
                <Button
                  size="sm"
                  variant="danger"
                  disabled={saving}
                  onClick={() => handleRemove(l)}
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
        title="Link subject to department"
        onClose={() => setAssignOpen(false)}
        width={420}
      >
        {error && <Banner>{error}</Banner>}
        <FormSection>
          <Select
            label="Subject"
            value={subjectCode}
            onChange={(e) => setSubjectCode(e.target.value)}
            options={available.map((s) => ({
              value: s.subjectCode,
              label: `${s.subjectCode} · ${s.name}`,
            }))}
            hint={
              available.length === 0
                ? "Every active subject is already linked. Create a new subject on the Subjects page first."
                : "Only active subjects that are not already linked are listed"
            }
          />
        </FormSection>
        <Note>
          Subjects are institution-wide. Linking one here makes it available to
          this department only.
        </Note>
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
            disabled={saving || !subjectCode}
          >
            {saving ? "Linking…" : "Link subject"}
          </Button>
        </div>
      </Modal>
    </div>
  );
}

export function DepartmentsPage() {
  const dispatch = useDispatch();
  const can = usePermission();
  const canManageHod = can("hod.create");
  const departments = useSelector(selectDepartmentsList);
  const hodUsers = useSelector(selectHodUsers);
  const hodUsersStatus = useSelector(selectHodUsersStatus);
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
  const [formError, setFormError] = useState(null);
  const [hodChoice, setHodChoice] = useState("");

  useListLoader(fetchDepartments, fetchStatus);

  useEffect(() => {
    if (canManageHod && hodUsersStatus === "idle") dispatch(fetchHodUsers());
  }, [dispatch, canManageHod, hodUsersStatus]);

  const filtered = departments.filter(
    (d) => statusFilter === "all" || d.status === statusFilter,
  );
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const current = selected
    ? departments.find((d) => d.departmentCode === selected.departmentCode) ||
      selected
    : null;

  function validateForm(checkCode) {
    const errors = {};
    if (!form.name.trim()) errors.name = "Department name is required";
    if (checkCode) {
      if (!form.departmentCode.trim())
        errors.departmentCode = "Department code is required";
      else if (!DEPT_CODE_RE.test(form.departmentCode.trim()))
        errors.departmentCode =
          "Use 2–6 uppercase letters or digits, for example CS";
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  }

  function explain(rejection, action, extra = {}) {
    if (rejection?.errorType === "Conflict") {
      if (action === "create") {
        const code = form.departmentCode.trim();
        const name = form.name.trim().toLowerCase();
        if (departments.some((d) => d.departmentCode === code))
          return `A department with the code ${code} already exists.`;
        if (departments.some((d) => d.name.toLowerCase() === name))
          return "A department with this name already exists.";
        return "This conflicts with an existing department (the code or the name is already used).";
      }
      if (action === "update")
        return "Another department already uses this name.";
      if (action === "hod" && extra.user) {
        const other = departments.find(
          (d) =>
            d.hodName === extra.user.name &&
            d.departmentCode !== current?.departmentCode,
        );
        if (other)
          return `${extra.user.name} is already head of ${other.name}. A person can lead only one department.`;
      }
    }
    return describeError(rejection);
  }

  function openCreate() {
    setForm({ name: "", departmentCode: "" });
    setFormErrors({});
    setFormError(null);
    dispatch(clearError());
    setCreateOpen(true);
  }

  async function handleCreate() {
    if (!validateForm(true)) return;
    setSaving(true);
    setFormError(null);
    const result = await dispatch(
      createDepartment({
        departmentCode: form.departmentCode.trim(),
        name: form.name.trim(),
      }),
    );
    setSaving(false);
    if (createDepartment.fulfilled.match(result)) {
      setCreateOpen(false);
      dispatch(addToast({ type: "success", message: "Department created." }));
    } else setFormError(explain(result.payload, "create"));
  }

  function openEdit(dept) {
    setSelected(dept);
    setForm({ name: dept.name, departmentCode: dept.departmentCode });
    setFormErrors({});
    setFormError(null);
    setEditOpen(true);
  }

  async function handleUpdate() {
    if (!validateForm(false)) return;
    setSaving(true);
    setFormError(null);
    const result = await dispatch(
      updateDepartment({
        departmentCode: selected.departmentCode,
        name: form.name.trim(),
      }),
    );
    setSaving(false);
    if (updateDepartment.fulfilled.match(result)) {
      setEditOpen(false);
      dispatch(addToast({ type: "success", message: "Department updated." }));
    } else setFormError(explain(result.payload, "update"));
  }

  function openStatus(dept) {
    setSelected(dept);
    setFormError(null);
    setStatusOpen(true);
  }

  async function handleStatusChange() {
    const newStatus = current.status === "active" ? "inactive" : "active";
    setSaving(true);
    setFormError(null);
    const result = await dispatch(
      changeDepartmentStatus({
        departmentCode: current.departmentCode,
        status: newStatus,
      }),
    );
    setSaving(false);
    if (changeDepartmentStatus.fulfilled.match(result)) {
      setStatusOpen(false);
      dispatch(
        addToast({
          type: "success",
          message: `Department ${newStatus === "active" ? "activated" : "deactivated"}.`,
        }),
      );
    } else setFormError(explain(result.payload, "status"));
  }

  function openHod(dept) {
    setSelected(dept);
    setHodChoice("");
    setFormError(null);
    setHodOpen(true);
  }

  async function handleHodSave() {
    const hasHod = !!current.hodName;
    const user = hodUsers.find((u) => u.institutionalId === hodChoice);
    if (!hasHod && !user) {
      setFormError("Select a person to assign.");
      return;
    }
    setSaving(true);
    setFormError(null);
    let result;
    let message;
    if (hasHod && !user) {
      result = await dispatch(
        removeHod({
          departmentCode: current.departmentCode,
          departmentName: current.name,
          name: current.hodName,
        }),
      );
      message = "Head of department removed.";
    } else if (hasHod) {
      result = await dispatch(
        changeHod({
          departmentCode: current.departmentCode,
          departmentName: current.name,
          institutionalId: user.institutionalId,
          name: user.name,
        }),
      );
      message = "Head of department changed.";
    } else {
      result = await dispatch(
        assignHod({
          departmentCode: current.departmentCode,
          departmentName: current.name,
          institutionalId: user.institutionalId,
          name: user.name,
        }),
      );
      message = "Head of department assigned.";
    }
    setSaving(false);
    if (result.meta.requestStatus === "fulfilled") {
      setHodOpen(false);
      dispatch(addToast({ type: "success", message }));
    } else setFormError(explain(result.payload, "hod", { user }));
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
      key: "hodName",
      label: "Head of Department",
      width: "1.2fr",
      render: (v) =>
        v ? (
          <span className="f-sans text-xs font-medium">{v}</span>
        ) : (
          <span className="f-sans text-xs" style={{ color: C.amber }}>
            Not assigned
          </span>
        ),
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
      width: "250px",
      render: (_, row) =>
        can("department.update") ? (
          <div className="flex gap-2 flex-wrap">
            <Button size="sm" variant="ghost" onClick={() => openEdit(row)}>
              Edit
            </Button>
            {canManageHod && row.status === "active" && (
              <Button size="sm" variant="ghost" onClick={() => openHod(row)}>
                {row.hodName ? "Change HOD" : "Assign HOD"}
              </Button>
            )}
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
        <LoadingSkeleton columns="100px 1.4fr 1.2fr 100px 250px" rows={5} />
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

  const hasHod = !!current?.hodName;

  return (
    <div>
      <PageHeader
        title="Departments"
        subtitle="Academic departments, heads of department and subject links"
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
            rows={paginated.map((d) => ({ ...d, id: d.departmentCode }))}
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
        title={current?.name || "Department"}
        onClose={() => setDetailOpen(false)}
        width={540}
      >
        {current && (
          <>
            <FormSection title="Department information">
              {[
                { label: "Department name", value: current.name, mono: false },
                { label: "Code", value: current.departmentCode, mono: true },
                {
                  label: "Head of department",
                  value: current.hodName || "Not assigned",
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
                <StatusChip status={current.status} />
              </div>
            </FormSection>
            <DepartmentSubjectsSection department={current} />
          </>
        )}
      </Modal>
      <Modal
        open={createOpen}
        title="Create department"
        onClose={() => setCreateOpen(false)}
      >
        {formError && <Banner>{formError}</Banner>}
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
            hint="2–6 uppercase letters or digits. It cannot be changed later."
          />
        </FormSection>
        <Note>
          The head of department and subjects can be added once the department
          exists.
        </Note>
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
        {formError && <Banner>{formError}</Banner>}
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
            disabled
            hint="The code identifies the department and cannot be changed."
          />
        </FormSection>
        <Note>
          To change the head of department or subjects, use their own actions.
        </Note>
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
        title={
          hasHod ? "Change head of department" : "Assign head of department"
        }
        onClose={() => setHodOpen(false)}
        width={440}
      >
        {current && (
          <>
            {formError && <Banner>{formError}</Banner>}
            <div
              className="mb-5 p-3"
              style={{ background: C.paperDeep, border: `1px solid ${C.line}` }}
            >
              <div className="f-sans text-xs mb-1" style={{ color: C.inkSoft }}>
                Department
              </div>
              <div className="f-sans text-sm font-medium">{current.name}</div>
              <div className="f-sans text-xs mt-2" style={{ color: C.inkSoft }}>
                Current head
              </div>
              <div
                className="f-sans text-sm mt-0.5"
                style={{ color: hasHod ? C.ink : C.amber }}
              >
                {current.hodName || "Not assigned"}
              </div>
            </div>
            <FormSection>
              <Select
                label={
                  hasHod ? "Select the new head" : "Select the head to assign"
                }
                value={hodChoice}
                onChange={(e) => setHodChoice(e.target.value)}
                options={hodUsers.map((u) => ({
                  value: u.institutionalId,
                  label: `${u.name} · ${u.institutionalId}`,
                }))}
                hint={
                  hodUsersStatus === "failed"
                    ? "Could not load users with the HOD role. Close and try again."
                    : hodUsers.length === 0 && hodUsersStatus === "succeeded"
                      ? "No active user has the HOD role yet. Create one on the Users page first."
                      : "Only active users with the HOD role are listed"
                }
              />
            </FormSection>
            {hasHod && (
              <div className="mt-2 mb-4">
                <span className="f-sans text-xs" style={{ color: C.inkSoft }}>
                  Leave the selection empty and save to remove the current head
                  instead.
                </span>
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
                variant={hasHod && !hodChoice ? "danger" : "primary"}
                onClick={handleHodSave}
                disabled={saving}
              >
                {saving
                  ? "Saving…"
                  : hasHod && !hodChoice
                    ? "Remove head"
                    : hasHod
                      ? "Change head"
                      : "Assign head"}
              </Button>
            </div>
          </>
        )}
      </Modal>
      <Modal
        open={statusOpen}
        title={
          current?.status === "active"
            ? "Deactivate department"
            : "Activate department"
        }
        onClose={() => setStatusOpen(false)}
        width={420}
      >
        {current && (
          <>
            {formError && <Banner>{formError}</Banner>}
            <div
              className="f-sans text-sm mb-6"
              style={{ color: C.inkSoft, lineHeight: 1.6 }}
            >
              {current.status === "active"
                ? `Deactivating "${current.name}" will make it unavailable across the system. Continue?`
                : `Reactivating "${current.name}" will restore its availability. Continue?`}
            </div>
            <div
              className="flex justify-end gap-3 pt-4"
              style={{ borderTop: `1px solid ${C.line}` }}
            >
              <Button variant="secondary" onClick={() => setStatusOpen(false)}>
                Cancel
              </Button>
              <Button
                variant={current.status === "active" ? "danger" : "primary"}
                onClick={handleStatusChange}
                disabled={saving}
              >
                {saving
                  ? "Saving…"
                  : current.status === "active"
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
