import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchUsers,
  createUser,
  changeUserRole,
  changeUserStatus,
  clearError,
  selectUsersList,
  selectUsersStatus,
  selectUsersError,
} from "../../store/slices/usersSlice";
import { usePermission } from "../../hooks/usePermission";
import { C } from "../../src/components/ui/token";
import { PageHeader } from "../../src/components/ui/PageHeader";
import { Button } from "../../src/components/ui/Button";
import { RoleBadge } from "../../src/components/ui/RoleBadge";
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
const ROLE_OPTIONS = [
  { value: "principal", label: "Principal" },
  { value: "admin", label: "Admin" },
  { value: "hod", label: "HOD" },
  { value: "teacher", label: "Teacher" },
  { value: "accountant", label: "Accountant" },
];
const STATUS_FILTERS = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];
const ROLE_FILTERS = [
  { value: "all", label: "All roles" },
  { value: "principal", label: "Principal" },
  { value: "admin", label: "Admin" },
  { value: "hod", label: "HOD" },
  { value: "teacher", label: "Teacher" },
  { value: "accountant", label: "Accountant" },
];
export function UsersPage() {
  const dispatch = useDispatch();
  const can = usePermission();
  const users = useSelector(selectUsersList);
  const fetchStatus = useSelector(selectUsersStatus);
  const error = useSelector(selectUsersError);
  const [statusFilter, setStatusFilter] = useState("all");
  const [roleFilter, setRoleFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [createOpen, setCreateOpen] = useState(false);
  const [roleOpen, setRoleOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    institutionalId: "",
    email: "",
    role: "",
  });
  const [formErrors, setFormErrors] = useState({});
  const [newRole, setNewRole] = useState("");
  useEffect(() => {
    if (fetchStatus === "idle") dispatch(fetchUsers());
  }, [dispatch, fetchStatus]);
  const filtered = users.filter((u) => {
    if (statusFilter !== "all" && u.status !== statusFilter) return false;
    if (roleFilter !== "all" && u.role !== roleFilter) return false;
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
    setForm({ institutionalId: "", email: "", role: "" });
    setFormErrors({});
    dispatch(clearError());
    setCreateOpen(true);
  }
  function validateCreate() {
    const errors = {};
    if (!form.institutionalId.trim())
      errors.institutionalId = "Institutional ID is required";
    if (!form.email.trim()) errors.email = "Email is required";
    if (!form.role) errors.role = "Role is required";
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  }
  async function handleCreate() {
    if (!validateCreate()) return;
    setSaving(true);
    const result = await dispatch(createUser(form));
    setSaving(false);
    if (createUser.fulfilled.match(result)) setCreateOpen(false);
  }
  function openChangeRole(user) {
    setSelectedUser(user);
    setNewRole(user.role);
    dispatch(clearError());
    setRoleOpen(true);
  }
  async function handleRoleChange() {
    if (!newRole || newRole === selectedUser.role) {
      setRoleOpen(false);
      return;
    }
    setSaving(true);
    const result = await dispatch(
      changeUserRole({ userId: selectedUser.userId, role: newRole }),
    );
    setSaving(false);
    if (changeUserRole.fulfilled.match(result)) setRoleOpen(false);
  }
  function openChangeStatus(user) {
    setSelectedUser(user);
    dispatch(clearError());
    setStatusOpen(true);
  }
  async function handleStatusChange() {
    const newStatus = selectedUser.status === "active" ? "inactive" : "active";
    setSaving(true);
    const result = await dispatch(
      changeUserStatus({ userId: selectedUser.userId, status: newStatus }),
    );
    setSaving(false);
    if (changeUserStatus.fulfilled.match(result)) setStatusOpen(false);
  }
  const columns = [
    {
      key: "institutionalId",
      label: "Institutional ID",
      width: "140px",
      render: (v) => <span className="f-mono text-xs">{v}</span>,
    },
    { key: "email", label: "Email", width: "1.8fr" },
    {
      key: "role",
      label: "Role",
      width: "1fr",
      render: (v) => <RoleBadge role={v} />,
    },
    {
      key: "status",
      label: "Status",
      width: "1fr",
      render: (v) => <StatusChip status={v} />,
    },
    {
      key: "mustChangePassword",
      label: "Pwd change",
      width: "100px",
      render: (v) => (
        <span
          className="f-sans text-xs"
          style={{ color: v ? C.amber : C.green }}
        >
          {v ? "Required" : "—"}
        </span>
      ),
    },
    {
      key: "_actions",
      label: "",
      width: "140px",
      render: (_, row) =>
        can("role.assign") ? (
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="ghost"
              onClick={() => openChangeRole(row)}
            >
              Role
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => openChangeStatus(row)}
            >
              {row.status === "active" ? "Deactivate" : "Activate"}
            </Button>
          </div>
        ) : null,
    },
  ];
  if (fetchStatus === "idle" || fetchStatus === "loading") {
    return (
      <div>
        <PageHeader title="Users" subtitle="Loading user accounts…" />
        <LoadingSkeleton columns="140px 1.8fr 1fr 1fr 100px 140px" rows={6} />
      </div>
    );
  }

  // ── Error ──
  if (fetchStatus === "failed") {
    return (
      <div>
        <PageHeader title="Users" />
        <ErrorState errorType={error} onRetry={() => dispatch(fetchUsers())} />
      </div>
    );
  }
  return (
    <div>
      <PageHeader
        title="Users"
        subtitle="Authentication accounts and role assignments"
        action={
          can("role.assign") && (
            <Button variant="primary" onClick={openCreate}>
              Create user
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
          options={ROLE_FILTERS}
          active={roleFilter}
          onChange={onFilterChange(setRoleFilter)}
        />
      </div>
      {paginated.length === 0 ? (
        <EmptyState
          title="No users found"
          description="Try adjusting the filters or create a new user account."
          action={can("role.assign") ? "Create user" : undefined}
          onAction={can("role.assign") ? openCreate : undefined}
        />
      ) : (
        <>
          <LedgerTable columns={columns} rows={paginated} />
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
        title="Create user account"
        onClose={() => setCreateOpen(false)}
      >
        <FormSection title="Account details">
          <Input
            label="Institutional ID"
            placeholder="e.g. TCH-012"
            value={form.institutionalId}
            onChange={(e) =>
              setForm((f) => ({ ...f, institutionalId: e.target.value }))
            }
            error={formErrors.institutionalId}
            hint="Assigned by the institution — read-only after creation"
          />
          <Input
            label="Email address"
            placeholder="user@institution.edu"
            type="email"
            value={form.email}
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            error={formErrors.email}
            hint="Cannot be changed after creation"
          />
          <Select
            label="Role"
            value={form.role}
            onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
            options={ROLE_OPTIONS}
            error={formErrors.role}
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
          A temporary password will be issued. The user must change it on first
          login.
        </div>
        <div
          className="flex justify-end gap-3 pt-4"
          style={{ borderTop: `1px solid ${C.line}` }}
        >
          <Button variant="secondary" onClick={() => setCreateOpen(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleCreate} disabled={saving}>
            {saving ? "Creating…" : "Create user"}
          </Button>
        </div>
      </Modal>
      <Modal
        open={roleOpen}
        title="Change role"
        onClose={() => setRoleOpen(false)}
        width={400}
      >
        {selectedUser && (
          <>
            <div className="mb-5">
              <div className="f-sans text-xs mb-1" style={{ color: C.inkSoft }}>
                User
              </div>
              <div className="f-mono text-sm">{selectedUser.email}</div>
              <div className="mt-2 flex items-center gap-2">
                <span className="f-sans text-xs" style={{ color: C.inkSoft }}>
                  Current role:
                </span>
                <RoleBadge role={selectedUser.role} />
              </div>
            </div>
            <FormSection>
              <Select
                label="New role"
                value={newRole}
                onChange={(e) => setNewRole(e.target.value)}
                options={ROLE_OPTIONS}
              />
            </FormSection>
            <div
              className="flex justify-end gap-3 pt-4"
              style={{ borderTop: `1px solid ${C.line}` }}
            >
              <Button variant="secondary" onClick={() => setRoleOpen(false)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                onClick={handleRoleChange}
                disabled={saving}
              >
                {saving ? "Saving…" : "Change role"}
              </Button>
            </div>
          </>
        )}
      </Modal>
      <Modal
        open={statusOpen}
        title={
          selectedUser?.status === "active"
            ? "Deactivate user"
            : "Activate user"
        }
        onClose={() => setStatusOpen(false)}
        width={400}
      >
        {selectedUser && (
          <>
            <div
              className="f-sans text-sm mb-6"
              style={{ color: C.inkSoft, lineHeight: 1.6 }}
            >
              {selectedUser.status === "active"
                ? `Deactivating ${selectedUser.email} will prevent them from signing in. Continue?`
                : `Reactivating ${selectedUser.email} will restore their access. Continue?`}
            </div>
            <div
              className="flex justify-end gap-3 pt-4"
              style={{ borderTop: `1px solid ${C.line}` }}
            >
              <Button variant="secondary" onClick={() => setStatusOpen(false)}>
                Cancel
              </Button>
              <Button
                variant={
                  selectedUser.status === "active" ? "danger" : "primary"
                }
                onClick={handleStatusChange}
                disabled={saving}
              >
                {saving
                  ? "Saving…"
                  : selectedUser.status === "active"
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
