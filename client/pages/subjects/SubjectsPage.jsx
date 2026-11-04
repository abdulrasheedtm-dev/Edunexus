import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchSubjects,
  createSubject,
  updateSubject,
  changeSubjectStatus,
  clearError,
  selectSubjectsList,
  selectSubjectsStatus,
  selectSubjectsError,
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
import { LoadingSkeleton } from "../../src/components/ui/LoadingSkeleton";
import { ErrorState } from "../../src/components/ui/ErrorState";
import { EmptyState } from "../../src/components/ui/EmptyState";

const SUBJECT_CODE_RE = /^[A-Z]{2,4}[-_]?\d{3,4}[A-Z]?$/;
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

export function SubjectsPage() {
  const dispatch = useDispatch();
  const can = usePermission();
  const subjects = useSelector(selectSubjectsList);
  const fetchStatus = useSelector(selectSubjectsStatus);
  const error = useSelector(selectSubjectsError);

  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: "", subjectCode: "" });
  const [formErrors, setFormErrors] = useState({});
  const [formError, setFormError] = useState(null);

  useListLoader(fetchSubjects, fetchStatus);

  const filtered = subjects.filter(
    (s) => statusFilter === "all" || s.status === statusFilter,
  );
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function validateForm(checkCode) {
    const errors = {};
    if (!form.name.trim()) errors.name = "Subject name is required";
    if (checkCode) {
      if (!form.subjectCode.trim())
        errors.subjectCode = "Subject code is required";
      else if (!SUBJECT_CODE_RE.test(form.subjectCode.trim()))
        errors.subjectCode =
          "Use 2–4 letters then 3–4 digits, for example PHY101";
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  }

  function explain(rejection, action) {
    if (rejection?.errorType === "Conflict") {
      if (action === "create") {
        const code = form.subjectCode.trim();
        const name = form.name.trim().toLowerCase();
        if (subjects.some((s) => s.subjectCode === code))
          return `A subject with the code ${code} already exists.`;
        if (subjects.some((s) => s.name.toLowerCase() === name))
          return "A subject with this name already exists.";
        return "This conflicts with an existing subject (the code or the name is already used).";
      }
      if (action === "update") return "Another subject already uses this name.";
    }
    return describeError(rejection);
  }

  function openCreate() {
    setForm({ name: "", subjectCode: "" });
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
      createSubject({
        subjectCode: form.subjectCode.trim(),
        name: form.name.trim(),
      }),
    );
    setSaving(false);
    if (createSubject.fulfilled.match(result)) {
      setCreateOpen(false);
      dispatch(addToast({ type: "success", message: "Subject created." }));
    } else setFormError(explain(result.payload, "create"));
  }

  function openEdit(subject) {
    setSelected(subject);
    setForm({ name: subject.name, subjectCode: subject.subjectCode });
    setFormErrors({});
    setFormError(null);
    setEditOpen(true);
  }

  async function handleUpdate() {
    if (!validateForm(false)) return;
    setSaving(true);
    setFormError(null);
    const result = await dispatch(
      updateSubject({
        subjectCode: selected.subjectCode,
        name: form.name.trim(),
      }),
    );
    setSaving(false);
    if (updateSubject.fulfilled.match(result)) {
      setEditOpen(false);
      dispatch(addToast({ type: "success", message: "Subject updated." }));
    } else setFormError(explain(result.payload, "update"));
  }

  function openStatus(subject) {
    setSelected(subject);
    setFormError(null);
    setStatusOpen(true);
  }

  async function handleStatusChange() {
    const newStatus = selected.status === "active" ? "inactive" : "active";
    setSaving(true);
    setFormError(null);
    const result = await dispatch(
      changeSubjectStatus({
        subjectCode: selected.subjectCode,
        status: newStatus,
      }),
    );
    setSaving(false);
    if (changeSubjectStatus.fulfilled.match(result)) {
      setStatusOpen(false);
      dispatch(
        addToast({
          type: "success",
          message: `Subject ${newStatus === "active" ? "activated" : "deactivated"}.`,
        }),
      );
    } else setFormError(explain(result.payload, "status"));
  }

  const columns = [
    {
      key: "subjectCode",
      label: "Code",
      width: "110px",
      render: (v) => <span className="f-mono text-xs">{v}</span>,
    },
    { key: "name", label: "Subject name", width: "1fr" },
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
        can("subject.update") ? (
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
        <PageHeader title="Subjects" subtitle="Loading subjects…" />
        <LoadingSkeleton columns="110px 1fr 100px 140px" rows={5} />
      </div>
    );
  }
  if (fetchStatus === "failed") {
    return (
      <div>
        <PageHeader title="Subjects" />
        <ErrorState
          errorType={error}
          onRetry={() => dispatch(fetchSubjects())}
        />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Subjects"
        subtitle="Institution-level. Link subjects to departments from the Departments page."
        action={
          can("subject.create") && (
            <Button variant="primary" onClick={openCreate}>
              Create subject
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
          title="No subjects found"
          description="Subjects are institution-wide and linked to departments separately."
          action={can("subject.create") ? "Create subject" : undefined}
          onAction={can("subject.create") ? openCreate : undefined}
        />
      ) : (
        <>
          <LedgerTable
            columns={columns}
            rows={paginated.map((s) => ({ ...s, id: s.subjectCode }))}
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
        title="Create subject"
        onClose={() => setCreateOpen(false)}
      >
        {formError && <Banner>{formError}</Banner>}
        <FormSection title="Subject details">
          <Input
            label="Subject name"
            placeholder="e.g. Physics"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            error={formErrors.name}
          />
          <Input
            label="Subject code"
            placeholder="e.g. PHY101"
            value={form.subjectCode}
            onChange={(e) =>
              setForm((f) => ({
                ...f,
                subjectCode: e.target.value.toUpperCase(),
              }))
            }
            error={formErrors.subjectCode}
            hint="2–4 letters then 3–4 digits. It cannot be changed later."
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
          Subjects are institution-wide. Link them to departments from the
          Departments page.
        </div>
        <div
          className="flex justify-end gap-3 pt-4"
          style={{ borderTop: `1px solid ${C.line}` }}
        >
          <Button variant="secondary" onClick={() => setCreateOpen(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleCreate} disabled={saving}>
            {saving ? "Creating…" : "Create subject"}
          </Button>
        </div>
      </Modal>

      <Modal
        open={editOpen}
        title="Edit subject"
        onClose={() => setEditOpen(false)}
      >
        {formError && <Banner>{formError}</Banner>}
        <FormSection title="Subject details">
          <Input
            label="Subject name"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            error={formErrors.name}
          />
          <Input
            label="Subject code"
            value={form.subjectCode}
            disabled
            hint="The code identifies the subject and cannot be changed."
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
          selected?.status === "active"
            ? "Deactivate subject"
            : "Activate subject"
        }
        onClose={() => setStatusOpen(false)}
        width={400}
      >
        {selected && (
          <>
            {formError && <Banner>{formError}</Banner>}
            <div
              className="f-sans text-sm mb-6"
              style={{ color: C.inkSoft, lineHeight: 1.6 }}
            >
              {selected.status === "active"
                ? `Deactivating "${selected.name}" will affect teacher assignments and assessments linked to it. Continue?`
                : `Reactivating "${selected.name}" will restore it across the system. Continue?`}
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
