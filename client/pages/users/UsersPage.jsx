import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchUsers,
  createUser,
  changeUserStatus,
  clearError,
  selectUsersList,
  selectUsersStatus,
  selectUsersError,
} from "../../store/slices/usersSlice";
import { selectUser, selectRole } from "../../store/slices/authSlice";
import { addToast } from "../../store/slices/toastSlice";
import { describeError } from "../../services/errorType";
import { usePermission } from "../../hooks/usePermission";
import { useListLoader } from "../../hooks/listLoader";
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
const ALL_ROLES = [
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
  { value: "owner", label: "Owner" },
  ...ALL_ROLES,
];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function passwordProblem(pw) {
  if (pw.length < 8) return "At least 8 characters";
  if (!/[A-Z]/.test(pw)) return "Must include an uppercase letter";
  if (!/[a-z]/.test(pw)) return "Must include a lowercase letter";
  if (!/\d/.test(pw)) return "Must include a digit";
  if (!/[!@&]/.test(pw)) return "Must include one of ! @ &";
  return null;
}

function generatePassword() {
  const pick = (chars, n) => {
    const out = [];
    const buf = new Uint32Array(n);
    crypto.getRandomValues(buf);
    for (let i = 0; i < n; i++) out.push(chars[buf[i] % chars.length]);
    return out;
  };
  const chars = [
    ...pick("ABCDEFGHJKLMNPQRSTUVWXYZ", 3),
    ...pick("abcdefghijkmnpqrstuvwxyz", 5),
    ...pick("23456789", 2),
    ...pick("!@&", 2),
  ];
  const rnd = new Uint32Array(chars.length);
  crypto.getRandomValues(rnd);
  for (let i = chars.length - 1; i > 0; i--) {
    const j = rnd[i] % (i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join("");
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

export function UsersPage() {
  const dispatch = useDispatch();
  const can = usePermission();
  const me = useSelector(selectUser);
  const myRole = useSelector(selectRole);
  const users = useSelector(selectUsersList);
  const fetchStatus = useSelector(selectUsersStatus);
  const error = useSelector(selectUsersError);

  const [statusFilter, setStatusFilter] = useState("all");
  const [roleFilter, setRoleFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [createOpen, setCreateOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "",
  });
  const [formErrors, setFormErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [created, setCreated] = useState(null);
  const [copyState, setCopyState] = useState("idle");

  useListLoader(fetchUsers, fetchStatus);

  const roleOptions =
    myRole === "owner"
      ? ALL_ROLES
      : ALL_ROLES.filter((r) => r.value !== "principal");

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

  function canChangeStatus(row) {
    if (!can("user.update")) return false;
    if (row.institutionalId === me?.institutionalId) return false;
    if (row.role === "owner") return false;
    if (myRole === "principal" && row.role === "principal") return false;
    return true;
  }

  function openCreate() {
    setForm({ name: "", email: "", password: generatePassword(), role: "" });
    setFormErrors({});
    setFormError(null);
    setCreated(null);
    setCopyState("idle");
    dispatch(clearError());
    setCreateOpen(true);
  }

  function validateCreate() {
    const errors = {};
    if (!form.name.trim()) errors.name = "Name is required";
    if (!form.email.trim()) errors.email = "Email is required";
    else if (!EMAIL_RE.test(form.email.trim()))
      errors.email = "Enter a valid email address";
    const pwProblem = passwordProblem(form.password);
    if (pwProblem) errors.password = pwProblem;
    if (!form.role) errors.role = "Role is required";
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleCreate() {
    if (!validateCreate()) return;
    setSaving(true);
    setFormError(null);
    const payload = {
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
      password: form.password,
      role: form.role,
    };
    const result = await dispatch(createUser(payload));
    setSaving(false);
    if (createUser.fulfilled.match(result)) {
      setCreated({
        name: payload.name,
        email: payload.email,
        password: payload.password,
        institutionalId: result.payload.createdUser?.institutionalId || "",
      });
      dispatch(addToast({ type: "success", message: "User created." }));
    } else {
      const rejection = result.payload;
      setFormError(
        describeError(rejection, {
          Conflict:
            "A user with this email already exists. Email addresses are unique across the whole system.",
          Forbidden: "You are not allowed to create a user with this role.",
        }),
      );
    }
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(
        `Email: ${created.email}\nTemporary password: ${created.password}`,
      );
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
    setTimeout(() => setCopyState("idle"), 2500);
  }

  function openChangeStatus(user) {
    setSelectedUser(user);
    setFormError(null);
    setStatusOpen(true);
  }

  async function handleStatusChange() {
    const newStatus = selectedUser.status === "active" ? "inactive" : "active";
    setSaving(true);
    setFormError(null);
    const result = await dispatch(
      changeUserStatus({
        institutionalId: selectedUser.institutionalId,
        status: newStatus,
      }),
    );
    setSaving(false);
    if (changeUserStatus.fulfilled.match(result)) {
      setStatusOpen(false);
      dispatch(
        addToast({
          type: "success",
          message: `User ${newStatus === "active" ? "activated" : "deactivated"}.`,
        }),
      );
    } else {
      setFormError(
        describeError(result.payload, {
          Forbidden: "You are not allowed to change this user's status.",
        }),
      );
    }
  }

  const columns = [
    {
      key: "institutionalId",
      label: "Institutional ID",
      width: "150px",
      render: (v) => <span className="f-mono text-xs">{v}</span>,
    },
    { key: "name", label: "Name", width: "1.2fr" },
    { key: "email", label: "Email", width: "1.6fr" },
    {
      key: "role",
      label: "Role",
      width: "110px",
      render: (v) => <RoleBadge role={v} />,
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
      width: "120px",
      render: (_, row) =>
        canChangeStatus(row) ? (
          <Button
            size="sm"
            variant="ghost"
            onClick={() => openChangeStatus(row)}
          >
            {row.status === "active" ? "Deactivate" : "Activate"}
          </Button>
        ) : null,
    },
  ];

  if (fetchStatus === "idle" || fetchStatus === "loading") {
    return (
      <div>
        <PageHeader title="Users" subtitle="Loading user accounts…" />
        <LoadingSkeleton
          columns="150px 1.2fr 1.6fr 110px 100px 120px"
          rows={6}
        />
      </div>
    );
  }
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
        subtitle="Sign-in accounts. A wrong role is fixed by deactivating the user and creating a new one."
        action={
          can("user.create") && (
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
          action={can("user.create") ? "Create user" : undefined}
          onAction={can("user.create") ? openCreate : undefined}
        />
      ) : (
        <>
          <LedgerTable
            columns={columns}
            rows={paginated.map((u) => ({ ...u, id: u.institutionalId }))}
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
        title={created ? "User created" : "Create user account"}
        onClose={() => setCreateOpen(false)}
      >
        {created ? (
          <>
            <div
              className="f-sans text-xs px-3 py-2.5 mb-4"
              style={{
                background: "#EAF3EE",
                color: C.green,
                borderLeft: `3px solid ${C.green}`,
              }}
            >
              {created.name} can now sign in. Share these details with them. The
              temporary password is shown only now.
            </div>
            <FormSection>
              {[
                {
                  label: "Institutional ID",
                  value: created.institutionalId || "Shown in the list",
                },
                { label: "Email", value: created.email },
                { label: "Temporary password", value: created.password },
              ].map((r) => (
                <div
                  key={r.label}
                  className="grid"
                  style={{ gridTemplateColumns: "160px 1fr" }}
                >
                  <span className="f-sans text-xs" style={{ color: C.inkSoft }}>
                    {r.label}
                  </span>
                  <span className="f-mono text-sm">{r.value}</span>
                </div>
              ))}
            </FormSection>
            <div className="f-sans text-xs mb-4" style={{ color: C.inkSoft }}>
              They will be asked to choose a new password the first time they
              sign in.
            </div>
            <div
              className="flex justify-end gap-3 pt-4"
              style={{ borderTop: `1px solid ${C.line}` }}
            >
              <Button
                variant={copyState === "copied" ? "primary" : "secondary"}
                onClick={handleCopy}
              >
                {copyState === "copied"
                  ? "Copied ✓"
                  : copyState === "failed"
                    ? "Copy failed. Select the text and copy it."
                    : "Copy details"}
              </Button>
              <Button variant="primary" onClick={() => setCreateOpen(false)}>
                Done
              </Button>
            </div>
          </>
        ) : (
          <>
            {formError && <Banner>{formError}</Banner>}
            <FormSection title="Account details">
              <Input
                label="Full name"
                placeholder="e.g. Asha Verma"
                value={form.name}
                onChange={(e) =>
                  setForm((f) => ({ ...f, name: e.target.value }))
                }
                error={formErrors.name}
              />
              <Input
                label="Email address"
                placeholder="user@institution.edu"
                type="email"
                value={form.email}
                onChange={(e) =>
                  setForm((f) => ({ ...f, email: e.target.value }))
                }
                error={formErrors.email}
                hint="Cannot be changed later. It must be unique across the system."
              />
              <Select
                label="Role"
                value={form.role}
                onChange={(e) =>
                  setForm((f) => ({ ...f, role: e.target.value }))
                }
                options={roleOptions}
                error={formErrors.role}
                hint="The role cannot be changed later."
              />
              <div className="flex items-end gap-3">
                <div className="flex-1">
                  <Input
                    label="Temporary password"
                    value={form.password}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, password: e.target.value }))
                    }
                    error={formErrors.password}
                    hint="At least 8 characters with upper and lower case, a digit and one of ! @ &"
                  />
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    setForm((f) => ({ ...f, password: generatePassword() }))
                  }
                >
                  Generate
                </Button>
              </div>
            </FormSection>
            <div
              className="f-sans text-xs px-3 py-2.5 mb-4"
              style={{
                background: C.paperDeep,
                color: C.inkSoft,
                borderLeft: `3px solid ${C.amber}`,
              }}
            >
              The user must change this password the first time they sign in. An
              institutional ID is issued automatically.
            </div>
            <div
              className="flex justify-end gap-3 pt-4"
              style={{ borderTop: `1px solid ${C.line}` }}
            >
              <Button variant="secondary" onClick={() => setCreateOpen(false)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                onClick={handleCreate}
                disabled={saving}
              >
                {saving ? "Creating…" : "Create user"}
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
        width={420}
      >
        {selectedUser && (
          <>
            {formError && <Banner>{formError}</Banner>}
            <div
              className="f-sans text-sm mb-6"
              style={{ color: C.inkSoft, lineHeight: 1.6 }}
            >
              {selectedUser.status === "active"
                ? `Deactivating ${selectedUser.email} signs them out immediately and prevents them from signing in. Continue?`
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
