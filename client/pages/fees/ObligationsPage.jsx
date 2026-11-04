import { useCallback, useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { api } from "../../services/api";
import { usePermission } from "../../hooks/usePermission";
import { addToast } from "../../store/slices/toastSlice";
import { toRejection, describeError } from "../../services/errorType";
import { formatINR, formatDate, titleCase } from "../../services/format";
import { C } from "../../src/components/ui/token";
import { PageHeader } from "../../src/components/ui/PageHeader";
import { Button } from "../../src/components/ui/Button";
import { LedgerTable } from "../../src/components/ui/LedgerTable";
import { Pagination } from "../../src/components/ui/Pagination";
import { StatusChip } from "../../src/components/ui/StatusChip";
import { Modal } from "../../src/components/ui/Modal";
import { LoadingSkeleton } from "../../src/components/ui/LoadingSkeleton";
import { ErrorState } from "../../src/components/ui/ErrorState";
import { EmptyState } from "../../src/components/ui/EmptyState";
import {
  StudentFeePicker,
  PickerNote,
  isValidDepartmentCode,
} from "./StudentFeePicker";

const PAGE_SIZE = 10;

export function ObligationsPage() {
  const dispatch = useDispatch();
  const can = usePermission();
  const canCreate = can("feeobligation.create");

  const [rows, setRows] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    total: 0,
    totalPages: 1,
  });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [createOpen, setCreateOpen] = useState(false);
  const [pickerKey, setPickerKey] = useState(0);
  const [selection, setSelection] = useState(null);
  const [formErrors, setFormErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async (p) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get("/feeobligation", {
        page: p,
        limit: PAGE_SIZE,
      });
      setRows(res?.data || []);
      setPagination(res?.pagination || { page: p, total: 0, totalPages: 1 });
    } catch (err) {
      setError(err.errorType || "default");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(page);
  }, [load, page]);

  function openCreate() {
    setSelection(null);
    setFormErrors({});
    setFormError(null);
    setPickerKey((k) => k + 1);
    setCreateOpen(true);
  }

  function validate() {
    const e = {};
    const s = selection || {};
    if (!s.institutionalId) e.institutionalId = "Select a student";
    if (!s.academicYear) e.enrollment = "Select the class";
    if (!isValidDepartmentCode(s.departmentCode))
      e.departmentCode = "Select the department";
    if (!s.feeType) e.fee = "Select a fee";
    setFormErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleCreate() {
    if (!validate()) return;
    setBusy(true);
    setFormError(null);
    try {
      await api.postText("/feeobligation", {
        departmentCode: selection.departmentCode,
        academicYear: selection.academicYear,
        className: selection.className,
        institutionalId: selection.institutionalId,
        feeType: selection.feeType,
        dueDate: selection.dueDate,
      });
      setCreateOpen(false);
      dispatch(
        addToast({ type: "success", message: "Fee obligation created." }),
      );
      if (page === 1) load(1);
      else setPage(1);
    } catch (err) {
      setFormError(describeError(toRejection(err)));
    } finally {
      setBusy(false);
    }
  }

  const columns = [
    { key: "name", label: "Student", width: "1.3fr" },
    {
      key: "feetype",
      label: "Fee",
      width: "110px",
      render: (_, row) => (
        <span className="f-sans text-xs">
          {titleCase(row.feetype ?? row.feeType)}
        </span>
      ),
    },
    {
      key: "amount",
      label: "Amount",
      width: "120px",
      render: (v) => <span className="f-mono text-xs">{formatINR(v)}</span>,
    },
    {
      key: "amountPaid",
      label: "Paid",
      width: "120px",
      render: (v) => (
        <span className="f-mono text-xs" style={{ color: C.green }}>
          {formatINR(v)}
        </span>
      ),
    },
    {
      key: "amountDue",
      label: "Outstanding",
      width: "120px",
      render: (v) => (
        <span
          className="f-mono text-xs"
          style={{ color: Number(v) > 0 ? C.amber : C.inkSoft }}
        >
          {formatINR(v)}
        </span>
      ),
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
  ];

  if (loading && rows.length === 0 && !error) {
    return (
      <div>
        <PageHeader title="Fee obligations" subtitle="Loading…" />
        <LoadingSkeleton
          columns="1.3fr 110px 120px 120px 120px 120px 100px"
          rows={5}
        />
      </div>
    );
  }
  if (error) {
    return (
      <div>
        <PageHeader title="Fee obligations" />
        <ErrorState errorType={error} onRetry={() => load(page)} />
      </div>
    );
  }

  const totalPages = Math.max(1, pagination.totalPages || 1);

  return (
    <div>
      <PageHeader
        title="Fee obligations"
        subtitle="What each student owes, in Indian rupees (₹)"
        action={
          canCreate && (
            <Button variant="primary" onClick={openCreate}>
              Create obligation
            </Button>
          )
        }
      />

      {rows.length === 0 ? (
        <EmptyState
          title="No fee obligations yet"
          description="Create an obligation to charge a fee to a student."
          action={canCreate ? "Create obligation" : undefined}
          onAction={canCreate ? openCreate : undefined}
        />
      ) : (
        <>
          <LedgerTable
            columns={columns}
            rows={rows.map((r, i) => ({
              ...r,
              id: `${r.name}-${r.dueDate}-${i}`,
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
        title="Create fee obligation"
        onClose={() => setCreateOpen(false)}
        width={520}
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
        <div className="flex flex-col gap-5">
          <StudentFeePicker
            key={pickerKey}
            onChange={setSelection}
            errors={formErrors}
          />
          {selection?.amount != null && (
            <PickerNote>
              Amount charged:{" "}
              <span className="f-mono">{formatINR(selection.amount)}</span> (set
              by the fee structure)
            </PickerNote>
          )}
        </div>
        <div
          className="flex justify-end gap-3 pt-4 mt-5"
          style={{ borderTop: `1px solid ${C.line}` }}
        >
          <Button variant="secondary" onClick={() => setCreateOpen(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleCreate} disabled={busy}>
            {busy ? "Creating…" : "Create obligation"}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
