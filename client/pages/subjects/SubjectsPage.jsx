import { useEffect, useState } from "react";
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
import { LoadingSkeleton } from "../../src/components/ui/LoadingSkeleton";
import { ErrorState } from "../../src/components/ui/ErrorState";
import { EmptyState } from "../../src/components/ui/EmptyState";
const PAGE_SIZE = 8;
const STATUS_FILTERS = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];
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
  useEffect(() => {
    if (fetchStatus === "idle") dispatch(fetchSubjects());
  }, [dispatch, fetchStatus]);
  const filtered = subjects.filter(
    (s) => statusFilter === "all" || s.status === statusFilter,
  );
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  function validateForm() {
    const errors = {};
    if (!form.name.trim()) errors.name = "Subject name is required";
    if (!form.subjectCode.trim())
      errors.subjectCode = "Subject code is required";
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  }
  function openCreate() {
    setForm({ name: "", subjectCode: "" });
    setFormErrors({});
    dispatch(clearError());
    setCreateOpen(true);
  }
  async function handleCreate() {
    if (!validateForm()) return;
    setSaving(true);
    const result = await dispatch(createSubject(form));
    setSaving(false);
    if (createSubject.fulfilled.match(result)) setCreateOpen(false);
  }
  function openEdit(subject) {
    setSelected(subject);
    setForm({ name: subject.name, subjectCode: subject.subjectCode });
    setFormErrors({});
    dispatch(clearError());
    setEditOpen(true);
  }
  async function handleUpdate() {
    if (!validateForm()) return;
    setSaving(true);
    const result = await dispatch(
      updateSubject({ subjectId: selected.subjectId, ...form }),
    );
    setSaving(false);
    if (updateSubject.fulfilled.match(result)) setEditOpen(false);
  }
  function openStatus(subject) {
    setSelected(subject);
    dispatch(clearError());
    setStatusOpen(true);
  }
  async function handleStatusChange() {
    const newStatus = selected.status === "active" ? "inactive" : "active";
    setSaving(true);
    const result = await dispatch(
      changeSubjectStatus({ subjectId: selected.subjectId, status: newStatus }),
    );
    setSaving(false);
    if (changeSubjectStatus.fulfilled.match(result)) setStatusOpen(false);
  }
  const columns = [
    {
      key: "subjectCode",
      label: "Code",
      width: "100px",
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
        <LoadingSkeleton columns="100px 1fr 100px 140px" rows={5} />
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
        subtitle="Institution-level — department assignment managed separately"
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
          description="Subjects are institution-wide and assigned to departments separately."
          action={can("subject.create") ? "Create subject" : undefined}
          onAction={can("subject.create") ? openCreate : undefined}
        />
      ) : (
        <>
          <LedgerTable
            columns={columns}
            rows={paginated.map((s) => ({ ...s, id: s.subjectId }))}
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
            placeholder="e.g. PHY"
            value={form.subjectCode}
            onChange={(e) =>
              setForm((f) => ({
                ...f,
                subjectCode: e.target.value.toUpperCase(),
              }))
            }
            error={formErrors.subjectCode}
            hint="Short uppercase code — used across the system"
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
          Subjects are institution-wide. Assign them to departments from the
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
            placeholder="e.g. PHY"
            value={form.subjectCode}
            onChange={(e) =>
              setForm((f) => ({
                ...f,
                subjectCode: e.target.value.toUpperCase(),
              }))
            }
            error={formErrors.subjectCode}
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
