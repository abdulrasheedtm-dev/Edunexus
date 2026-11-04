import { useCallback, useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { api } from "../../services/api";
import { usePermission } from "../../hooks/usePermission";
import { addToast } from "../../store/slices/toastSlice";
import { toRejection, describeError } from "../../services/errorType";
import {
  formatINR,
  formatDate,
  titleCase,
  todayISO,
} from "../../services/format";
import { C } from "../../src/components/ui/token";
import { PageHeader } from "../../src/components/ui/PageHeader";
import { Button } from "../../src/components/ui/Button";
import { LedgerTable } from "../../src/components/ui/LedgerTable";
import { Pagination } from "../../src/components/ui/Pagination";
import { StatusChip } from "../../src/components/ui/StatusChip";
import { Modal } from "../../src/components/ui/Modal";
import { Input } from "../../src/components/ui/Input";
import { Select } from "../../src/components/ui/Select";
import { LoadingSkeleton } from "../../src/components/ui/LoadingSkeleton";
import { ErrorState } from "../../src/components/ui/ErrorState";
import { EmptyState } from "../../src/components/ui/EmptyState";
import {
  StudentFeePicker,
  PickerNote,
  isValidDepartmentCode,
} from "./StudentFeePicker";
const PAGE_SIZE = 10;
const METHODS = [
  { value: "cash", label: "Cash" },
  { value: "bank_transfer", label: "Bank transfer" },
  { value: "card", label: "Card" },
  { value: "upi", label: "UPI" },
];
const METHOD_LABEL = {
  cash: "Cash",
  bank_transfer: "Bank transfer",
  card: "Card",
  upi: "UPI",
};
const EMPTY_FORM = {
  amount: "",
  paymentMethod: "",
  transactionReference: "",
  paidAt: "",
};

export function PaymentsPage() {
  const dispatch = useDispatch();
  const can = usePermission();
  const canCreate = can("payment.create");
  const canReverse = can("payment.update");

  const [rows, setRows] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    total: 0,
    totalPages: 1,
  });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const [createOpen, setCreateOpen] = useState(false);
  const [pickerKey, setPickerKey] = useState(0);
  const [selection, setSelection] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [formError, setFormError] = useState(null);

  const [reverseRow, setReverseRow] = useState(null);
  const [reason, setReason] = useState("");
  const [reasonError, setReasonError] = useState(null);
  const [reverseError, setReverseError] = useState(null);

  const load = useCallback(async (p) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get("/payment", { page: p, limit: PAGE_SIZE });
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
    setForm({ ...EMPTY_FORM, paidAt: todayISO() });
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
    const amt = Number(form.amount);
    if (!form.amount || !Number.isFinite(amt) || amt <= 0)
      e.amount = "Enter an amount greater than 0";
    if (!form.paymentMethod) e.paymentMethod = "Select a payment method";
    if (!form.paidAt) e.paidAt = "Payment date is required";
    setFormErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleCreate() {
    if (!validate()) return;
    setBusy(true);
    setFormError(null);
    try {
      const body = {
        departmentCode: selection.departmentCode,
        academicYear: selection.academicYear,
        className: selection.className,
        institutionalId: selection.institutionalId,
        feeType: selection.feeType,
        dueDate: selection.dueDate,
        amount: Number(form.amount),
        paymentMethod: form.paymentMethod,
        paidAt: form.paidAt,
      };
      if (form.transactionReference.trim())
        body.transactionReference = form.transactionReference.trim();
      await api.postText("/payment", body);
      setCreateOpen(false);
      dispatch(
        addToast({
          type: "success",
          message: `Payment of ${formatINR(body.amount)} recorded.`,
        }),
      );
      if (page === 1) load(1);
      else setPage(1);
    } catch (err) {
      setFormError(
        describeError(toRejection(err), {
          Conflict:
            "This payment conflicts with an existing record. It may exceed the amount still outstanding.",
        }),
      );
    } finally {
      setBusy(false);
    }
  }

  function openReverse(row) {
    setReverseRow(row);
    setReason("");
    setReasonError(null);
    setReverseError(null);
  }

  async function handleReverse() {
    if (!reason.trim()) {
      setReasonError("A reason is required to reverse a payment");
      return;
    }
    setBusy(true);
    setReverseError(null);
    try {
      await api.patchText("/payment", {
        paymentId: reverseRow.paymentId,
        reason: reason.trim(),
      });
      setReverseRow(null);
      dispatch(addToast({ type: "success", message: "Payment reversed." }));
      load(page);
    } catch (err) {
      setReverseError(describeError(toRejection(err)));
    } finally {
      setBusy(false);
    }
  }

  const columns = [
    { key: "name", label: "Student", width: "1.2fr" },
    {
      key: "amount",
      label: "Amount",
      width: "120px",
      render: (v) => <span className="f-mono text-xs">{formatINR(v)}</span>,
    },
    {
      key: "paymentMethod",
      label: "Method",
      width: "120px",
      render: (v) => (
        <span className="f-sans text-xs">
          {METHOD_LABEL[v] || titleCase(v)}
        </span>
      ),
    },
    {
      key: "transactionReference",
      label: "Reference",
      width: "1fr",
      render: (v) => <span className="f-mono text-xs">{v || "—"}</span>,
    },
    {
      key: "paidAt",
      label: "Paid on",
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
      width: "100px",
      render: (_, row) =>
        canReverse && !/revers/i.test(row.status || "") ? (
          <Button size="sm" variant="ghost" onClick={() => openReverse(row)}>
            Reverse
          </Button>
        ) : null,
    },
  ];

  if (loading && rows.length === 0 && !error) {
    return (
      <div>
        <PageHeader title="Payments" subtitle="Loading…" />
        <LoadingSkeleton
          columns="1.2fr 120px 120px 1fr 120px 100px 100px"
          rows={5}
        />
      </div>
    );
  }
  if (error) {
    return (
      <div>
        <PageHeader title="Payments" />
        <ErrorState errorType={error} onRetry={() => load(page)} />
      </div>
    );
  }

  const totalPages = Math.max(1, pagination.totalPages || 1);

  return (
    <div>
      <PageHeader
        title="Payments"
        subtitle="Fee payments received, in Indian rupees (₹). Mistakes are reversed, never deleted."
        action={
          canCreate && (
            <Button variant="primary" onClick={openCreate}>
              Record payment
            </Button>
          )
        }
      />

      {rows.length === 0 ? (
        <EmptyState
          title="No payments yet"
          description="Record a payment against a student's fee obligation."
          action={canCreate ? "Record payment" : undefined}
          onAction={canCreate ? openCreate : undefined}
        />
      ) : (
        <>
          <LedgerTable
            columns={columns}
            rows={rows.map((r) => ({ ...r, id: r.paymentId }))}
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
        title="Record payment"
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
              Fee amount:{" "}
              <span className="f-mono">{formatINR(selection.amount)}</span>. A
              payment cannot exceed what is still outstanding.
            </PickerNote>
          )}
          <Input
            label="Amount paid (₹)"
            type="number"
            placeholder="e.g. 12500"
            value={form.amount}
            onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
            error={formErrors.amount}
          />
          <Select
            label="Payment method"
            value={form.paymentMethod}
            onChange={(e) =>
              setForm((f) => ({ ...f, paymentMethod: e.target.value }))
            }
            options={METHODS}
            error={formErrors.paymentMethod}
          />
          <Input
            label="Transaction reference (optional)"
            placeholder="UPI ID, cheque or bank reference"
            value={form.transactionReference}
            onChange={(e) =>
              setForm((f) => ({ ...f, transactionReference: e.target.value }))
            }
          />
          <Input
            label="Payment date"
            type="date"
            value={form.paidAt}
            onChange={(e) => setForm((f) => ({ ...f, paidAt: e.target.value }))}
            error={formErrors.paidAt}
          />
        </div>
        <div
          className="flex justify-end gap-3 pt-4 mt-5"
          style={{ borderTop: `1px solid ${C.line}` }}
        >
          <Button variant="secondary" onClick={() => setCreateOpen(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleCreate} disabled={busy}>
            {busy ? "Saving…" : "Record payment"}
          </Button>
        </div>
      </Modal>
      <Modal
        open={!!reverseRow}
        title="Reverse payment"
        onClose={() => setReverseRow(null)}
        width={420}
      >
        {reverseRow && (
          <>
            <div
              className="mb-4 p-3"
              style={{ background: C.paperDeep, border: `1px solid ${C.line}` }}
            >
              <div className="f-sans text-sm font-medium">
                {reverseRow.name}
              </div>
              <div
                className="f-mono text-xs mt-0.5"
                style={{ color: C.inkSoft }}
              >
                {formatINR(reverseRow.amount)} ·{" "}
                {METHOD_LABEL[reverseRow.paymentMethod] ||
                  titleCase(reverseRow.paymentMethod)}{" "}
                · {formatDate(reverseRow.paidAt)}
              </div>
            </div>
            {reverseError && (
              <div
                className="f-sans text-xs px-3 py-2 mb-4"
                style={{
                  background: "#F5EAEA",
                  color: C.oxblood,
                  borderLeft: `3px solid ${C.oxblood}`,
                }}
              >
                {reverseError}
              </div>
            )}
            <div className="flex flex-col gap-1">
              <label className="f-sans text-xs" style={{ color: C.inkSoft }}>
                Reason (required, kept in the audit log)
              </label>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                rows={3}
                placeholder="Why is this payment being reversed?"
                className="f-sans"
                style={{
                  width: "100%",
                  background: "transparent",
                  border: `1px solid ${C.line}`,
                  padding: 8,
                  fontSize: 14,
                  outline: "none",
                  color: C.ink,
                  resize: "vertical",
                }}
              />
              {reasonError && (
                <span className="f-sans text-xs" style={{ color: C.oxblood }}>
                  {reasonError}
                </span>
              )}
            </div>
            <div
              className="flex justify-end gap-3 pt-4 mt-4"
              style={{ borderTop: `1px solid ${C.line}` }}
            >
              <Button variant="secondary" onClick={() => setReverseRow(null)}>
                Cancel
              </Button>
              <Button variant="danger" onClick={handleReverse} disabled={busy}>
                {busy ? "Reversing…" : "Reverse payment"}
              </Button>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}
