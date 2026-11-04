import { useCallback, useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { api } from "../../services/api";
import { usePermission } from "../../hooks/usePermission";
import { addToast } from "../../store/slices/toastSlice";
import { toRejection, describeError } from "../../services/errorType";
import {
  loadDepartments,
  loadAcademicYears,
  loadClasses,
} from "../../services/lookups";
import { formatINR, formatDate, toDay, titleCase } from "../../services/format";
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
import { StatusChip } from "../../src/components/ui/StatusChip";
import { LoadingSkeleton } from "../../src/components/ui/LoadingSkeleton";
import { ErrorState } from "../../src/components/ui/ErrorState";
import { EmptyState } from "../../src/components/ui/EmptyState";

const PAGE_SIZE = 10;
const STATUS_FILTERS = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];
const FEE_TYPES = [
  { value: "tuition", label: "Tuition" },
  { value: "admission", label: "Admission" },
  { value: "exam", label: "Exam" },
  { value: "other", label: "Other" },
];
const EMPTY_FORM = {
  departmentName: "",
  academicYear: "",
  className: "",
  feeType: "",
  amount: "",
  dueDate: "",
};

export function FeesPage() {
  const dispatch = useDispatch();
  const can = usePermission();
  const canCreate = can("feestructure.create");
  const canUpdate = can("feestructure.update");

  const [rows, setRows] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    total: 0,
    totalPages: 1,
  });
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const [departments, setDepartments] = useState([]);
  const [years, setYears] = useState([]);
  const [classes, setClasses] = useState([]);

  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [formError, setFormError] = useState(null);

  const load = useCallback(async (p, sf) => {
    setLoading(true);
    setError(null);
    try {
      const query = { page: p, limit: PAGE_SIZE };
      if (sf !== "all") query.status = sf;
      const res = await api.get("/feestructure", query);
      setRows(res?.data || []);
      setPagination(res?.pagination || { page: p, total: 0, totalPages: 1 });
    } catch (err) {
      setError(err.errorType || "default");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(page, statusFilter);
  }, [load, page, statusFilter]);

  useEffect(() => {
    if (!canCreate && !canUpdate) return;
    loadDepartments()
      .then(setDepartments)
      .catch(() => {});
    loadAcademicYears()
      .then(setYears)
      .catch(() => {});
    loadClasses()
      .then(setClasses)
      .catch(() => {});
  }, [canCreate, canUpdate]);

  const classOptions = classes
    .filter(
      (c) =>
        c.status === "active" &&
        c.departmentName === form.departmentName &&
        c.academicYearLabel === form.academicYear,
    )
    .map((c) => ({ value: c.name, label: `${c.name} (${c.classCode})` }));

  function openCreate() {
    setForm(EMPTY_FORM);
    setFormErrors({});
    setFormError(null);
    setCreateOpen(true);
  }

  function validate() {
    const e = {};
    if (!form.departmentName) e.departmentName = "Department is required";
    if (!form.academicYear) e.academicYear = "Academic year is required";
    if (!form.className) e.className = "Class is required";
    if (!form.feeType) e.feeType = "Fee type is required";
    const amt = Number(form.amount);
    if (!form.amount || !Number.isFinite(amt) || amt <= 0)
      e.amount = "Enter an amount greater than 0";
    if (!form.dueDate) e.dueDate = "Due date is required";
    setFormErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleCreate() {
    if (!validate()) return;
    setBusy(true);
    setFormError(null);
    try {
      await api.postText("/feestructure", {
        departmentName: form.departmentName,
        academicYear: form.academicYear,
        className: form.className,
        feeType: form.feeType,
        amount: Number(form.amount),
        dueDate: form.dueDate,
      });
      setCreateOpen(false);
      dispatch(addToast({ type: "success", message: "Fee structure added." }));
      if (page === 1) load(1, statusFilter);
      else setPage(1);
    } catch (err) {
      setFormError(describeError(toRejection(err)));
    } finally {
      setBusy(false);
    }
  }

  async function handleStatus(row, status) {
    const cls = classes.find((c) => c.classCode === row.classCode);
    if (!cls) {
      dispatch(
        addToast({
          type: "error",
          message:
            "Could not work out the department for this class. Reload and try again.",
        }),
      );
      return;
    }
    setBusy(true);
    try {
      await api.patchText("/feestructure/status", {
        departmentName: cls.departmentName,
        academicYear: row.label,
        className: row.name,
        feeType: row.feeType,
        dueDate: toDay(row.dueDate),
        status,
      });
      dispatch(
        addToast({
          type: "success",
          message: `Fee structure ${status === "active" ? "activated" : "deactivated"}.`,
        }),
      );
      load(page, statusFilter);
    } catch (err) {
      dispatch(
        addToast({ type: "error", message: describeError(toRejection(err)) }),
      );
    } finally {
      setBusy(false);
    }
  }

  const columns = [
    {
      key: "name",
      label: "Class",
      width: "1.3fr",
      render: (v, row) => (
        <span>
          <span className="f-sans text-sm">{v}</span>{" "}
          <span className="f-mono text-xs" style={{ color: C.inkSoft }}>
            {row.classCode}
          </span>
        </span>
      ),
    },
    {
      key: "label",
      label: "Academic year",
      width: "120px",
      render: (v) => <span className="f-mono text-xs">{v}</span>,
    },
    {
      key: "feeType",
      label: "Type",
      width: "110px",
      render: (v) => <span className="f-sans text-xs">{titleCase(v)}</span>,
    },
    {
      key: "amount",
      label: "Amount",
      width: "120px",
      render: (v) => <span className="f-mono text-xs">{formatINR(v)}</span>,
    },
    {
      key: "dueDate",
      label: "Due date",
      width: "120px",
      render: (v) => <span className="f-mono text-xs">{formatDate(v)}</span>,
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
        canUpdate ? (
          <Button
            size="sm"
            variant="ghost"
            disabled={busy}
            onClick={() =>
              handleStatus(row, row.status === "active" ? "inactive" : "active")
            }
          >
            {row.status === "active" ? "Deactivate" : "Activate"}
          </Button>
        ) : null,
    },
  ];

  if (loading && rows.length === 0 && !error) {
    return (
      <div>
        <PageHeader title="Fee structure" subtitle="Loading…" />
        <LoadingSkeleton
          columns="1.3fr 120px 110px 120px 120px 100px 120px"
          rows={5}
        />
      </div>
    );
  }
  if (error) {
    return (
      <div>
        <PageHeader title="Fee structure" />
        <ErrorState
          errorType={error}
          onRetry={() => load(page, statusFilter)}
        />
      </div>
    );
  }

  const totalPages = Math.max(1, pagination.totalPages || 1);

  return (
    <div>
      <PageHeader
        title="Fee structure"
        subtitle="Fees charged per class and academic year, in Indian rupees (₹)"
        action={
          canCreate && (
            <Button variant="primary" onClick={openCreate}>
              Add fee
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

      {rows.length === 0 ? (
        <EmptyState
          title="No fee structures found"
          description="Fee structures are created per class and academic year."
          action={canCreate ? "Add fee" : undefined}
          onAction={canCreate ? openCreate : undefined}
        />
      ) : (
        <>
          <LedgerTable
            columns={columns}
            rows={rows.map((r, i) => ({
              ...r,
              id: `${r.classCode}-${r.feeType}-${toDay(r.dueDate)}-${i}`,
            }))}
          />
          <Pagination
            page={pagination.page || page}
            totalPages={totalPages}
            total={pagination.total || rows.length}
            pageSize={PAGE_SIZE}
            onChange={setPage}
          />
        </>
      )}

      <Modal
        open={createOpen}
        title="Add fee structure"
        onClose={() => setCreateOpen(false)}
      >
        {formError && (
          <div
            className="f-sans text-xs px-3 py-2 mb-4"
            style={{
              background: "#F5EAEA",
              color: C.oxblood,
              borderLeft: `3px solid ${C.oxblood}`,
            }}
          >
            {formError}
          </div>
        )}
        <FormSection title="Fee details">
          <Select
            label="Department"
            value={form.departmentName}
            onChange={(e) =>
              setForm((f) => ({
                ...f,
                departmentName: e.target.value,
                className: "",
              }))
            }
            options={departments.map((d) => ({ value: d.name, label: d.name }))}
            error={formErrors.departmentName}
          />
          <Select
            label="Academic year"
            value={form.academicYear}
            onChange={(e) =>
              setForm((f) => ({
                ...f,
                academicYear: e.target.value,
                className: "",
              }))
            }
            options={years.map((y) => ({
              value: y.label,
              label: `${y.label}${y.status === "active" ? " (active)" : ""}`,
            }))}
            error={formErrors.academicYear}
          />
          <Select
            label="Class"
            value={form.className}
            onChange={(e) =>
              setForm((f) => ({ ...f, className: e.target.value }))
            }
            options={classOptions}
            disabled={!form.departmentName || !form.academicYear}
            error={formErrors.className}
            hint={
              form.departmentName &&
              form.academicYear &&
              classOptions.length === 0
                ? "No active class in this department for that year."
                : undefined
            }
          />
          <Select
            label="Fee type"
            value={form.feeType}
            onChange={(e) =>
              setForm((f) => ({ ...f, feeType: e.target.value }))
            }
            options={FEE_TYPES}
            error={formErrors.feeType}
          />
          <Input
            label="Amount (₹)"
            type="number"
            placeholder="e.g. 25000"
            value={form.amount}
            onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
            error={formErrors.amount}
          />
          <Input
            label="Due date"
            type="date"
            value={form.dueDate}
            onChange={(e) =>
              setForm((f) => ({ ...f, dueDate: e.target.value }))
            }
            error={formErrors.dueDate}
          />
        </FormSection>
        <div
          className="flex justify-end gap-3 pt-4"
          style={{ borderTop: `1px solid ${C.line}` }}
        >
          <Button variant="secondary" onClick={() => setCreateOpen(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleCreate} disabled={busy}>
            {busy ? "Saving…" : "Add fee"}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
