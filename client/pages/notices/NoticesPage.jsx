import { useCallback, useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { api } from "../../services/api";
import { usePermission } from "../../hooks/usePermission";
import { addToast } from "../../store/slices/toastSlice";
import { toRejection, describeError } from "../../services/errorType";
import { formatDate, toDay, todayISO, titleCase } from "../../services/format";
import { C } from "../../src/components/ui/token";
import { PageHeader } from "../../src/components/ui/PageHeader";
import { Button } from "../../src/components/ui/Button";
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

const PAGE_SIZE = 20;
const AUDIENCES = [
  { value: "all", label: "Everyone" },
  { value: "teachers", label: "Teachers" },
  { value: "students", label: "Students" },
  { value: "parents", label: "Parents" },
];
const AUDIENCE_NOTE = {
  students:
    "Students and parents have no logins, so nobody will receive this live.",
  parents:
    "Students and parents have no logins, so nobody will receive this live.",
};
const EMPTY_FORM = { title: "", content: "", audience: "", noticeDate: "" };

export function NoticesPage() {
  const dispatch = useDispatch();
  const can = usePermission();
  const canCreate = can("notice.create");
  const canUpdate = can("notice.update");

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
  const [form, setForm] = useState(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [selected, setSelected] = useState(null);

  const load = useCallback(async (p) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get("/notice", { page: p, limit: PAGE_SIZE });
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

  useEffect(() => {
    const reload = () => load(page);
    window.addEventListener("edunexus:notice", reload);
    return () => window.removeEventListener("edunexus:notice", reload);
  }, [load, page]);

  function openCreate() {
    setForm({ ...EMPTY_FORM, noticeDate: todayISO() });
    setFormErrors({});
    setFormError(null);
    setCreateOpen(true);
  }

  function validate() {
    const e = {};
    if (!form.title.trim()) e.title = "Title is required";
    else if (form.title.trim().length > 200)
      e.title = "Title can be at most 200 characters";
    if (!form.content.trim()) e.content = "Content is required";
    else if (form.content.trim().length > 10000)
      e.content = "Content can be at most 10,000 characters";
    if (!form.audience) e.audience = "Choose who this is for";
    if (!form.noticeDate) e.noticeDate = "Notice date is required";
    setFormErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleCreate() {
    if (!validate()) return;
    setBusy(true);
    setFormError(null);
    try {
      await api.postText("/notice", {
        title: form.title.trim(),
        content: form.content.trim(),
        audience: form.audience,
        noticeDate: form.noticeDate,
      });
      setCreateOpen(false);
      dispatch(addToast({ type: "success", message: "Notice posted." }));
      if (page === 1) load(1);
      else setPage(1);
    } catch (err) {
      setFormError(
        describeError(toRejection(err), {
          Conflict:
            "A notice with this title and date already exists. Change the title or the date.",
        }),
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleStatus(row, newStatus) {
    setBusy(true);
    try {
      await api.patchText("/notice/status", {
        title: row.title,
        noticeDate: toDay(row.noticeDate),
        newStatus,
      });
      dispatch(
        addToast({
          type: "success",
          message: `Notice ${newStatus === "active" ? "activated" : "deactivated"}.`,
        }),
      );
      setSelected(null);
      load(page);
    } catch (err) {
      dispatch(
        addToast({ type: "error", message: describeError(toRejection(err)) }),
      );
    } finally {
      setBusy(false);
    }
  }

  const columns = [
    { key: "title", label: "Title", width: "1.6fr" },
    {
      key: "audience",
      label: "For",
      width: "110px",
      render: (v) => (
        <span className="f-sans text-xs">
          {v === "all" ? "Everyone" : titleCase(v)}
        </span>
      ),
    },
    {
      key: "noticeDate",
      label: "Notice date",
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
      width: "190px",
      render: (_, row) => (
        <div className="flex gap-2">
          <Button size="sm" variant="ghost" onClick={() => setSelected(row)}>
            View
          </Button>
          {canUpdate && (
            <Button
              size="sm"
              variant="ghost"
              disabled={busy}
              onClick={() =>
                handleStatus(
                  row,
                  row.status === "active" ? "inactive" : "active",
                )
              }
            >
              {row.status === "active" ? "Deactivate" : "Activate"}
            </Button>
          )}
        </div>
      ),
    },
  ];

  if (loading && rows.length === 0 && !error) {
    return (
      <div>
        <PageHeader title="Notices" subtitle="Loading…" />
        <LoadingSkeleton columns="1.6fr 110px 120px 100px 190px" rows={5} />
      </div>
    );
  }
  if (error) {
    return (
      <div>
        <PageHeader title="Notices" />
        <ErrorState errorType={error} onRetry={() => load(page)} />
      </div>
    );
  }

  const totalPages = Math.max(1, pagination.totalPages || 1);

  return (
    <div>
      <PageHeader
        title="Notices"
        subtitle="Announcements for the institution. Everyone with notice access sees every notice."
        action={
          canCreate && (
            <Button variant="primary" onClick={openCreate}>
              Post notice
            </Button>
          )
        }
      />

      {rows.length === 0 ? (
        <EmptyState
          title="No notices yet"
          description="Post a notice to announce something to the institution."
          action={canCreate ? "Post notice" : undefined}
          onAction={canCreate ? openCreate : undefined}
        />
      ) : (
        <>
          <LedgerTable
            columns={columns}
            rows={rows.map((r, i) => ({
              ...r,
              id: `${r.title}-${toDay(r.noticeDate)}-${i}`,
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
        title="Post notice"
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
        <FormSection title="Notice details">
          <Input
            label="Title"
            placeholder="Notice title"
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            error={formErrors.title}
            hint={`${form.title.length}/200`}
          />
          <div className="flex flex-col gap-1">
            <label className="f-sans text-xs" style={{ color: C.inkSoft }}>
              Content
            </label>
            <textarea
              value={form.content}
              onChange={(e) =>
                setForm((f) => ({ ...f, content: e.target.value }))
              }
              rows={5}
              placeholder="Notice content…"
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
            {formErrors.content && (
              <span className="f-sans text-xs" style={{ color: C.oxblood }}>
                {formErrors.content}
              </span>
            )}
          </div>
          <Select
            label="For"
            value={form.audience}
            onChange={(e) =>
              setForm((f) => ({ ...f, audience: e.target.value }))
            }
            options={AUDIENCES}
            error={formErrors.audience}
            hint={AUDIENCE_NOTE[form.audience]}
          />
          <Input
            label="Notice date"
            type="date"
            value={form.noticeDate}
            onChange={(e) =>
              setForm((f) => ({ ...f, noticeDate: e.target.value }))
            }
            error={formErrors.noticeDate}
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
            {busy ? "Posting…" : "Post notice"}
          </Button>
        </div>
      </Modal>

      <Modal
        open={!!selected}
        title={selected?.title || "Notice"}
        onClose={() => setSelected(null)}
        width={520}
      >
        {selected && (
          <FormSection>
            {[
              {
                label: "Audience",
                value:
                  selected.audience === "all"
                    ? "Everyone"
                    : titleCase(selected.audience),
                mono: false,
              },
              {
                label: "Notice date",
                value: formatDate(selected.noticeDate),
                mono: true,
              },
            ].map((r) => (
              <div
                key={r.label}
                className="grid"
                style={{ gridTemplateColumns: "120px 1fr" }}
              >
                <span className="f-sans text-xs" style={{ color: C.inkSoft }}>
                  {r.label}
                </span>
                <span className={`text-sm ${r.mono ? "f-mono" : "f-sans"}`}>
                  {r.value}
                </span>
              </div>
            ))}
            <div className="grid" style={{ gridTemplateColumns: "120px 1fr" }}>
              <span className="f-sans text-xs" style={{ color: C.inkSoft }}>
                Status
              </span>
              <StatusChip status={selected.status} />
            </div>
            <div className="mt-3">
              <div className="f-sans text-xs mb-1" style={{ color: C.inkSoft }}>
                Content
              </div>
              <div
                className="f-sans text-sm p-3"
                style={{
                  background: C.paperDeep,
                  lineHeight: 1.7,
                  whiteSpace: "pre-wrap",
                }}
              >
                {selected.content}
              </div>
            </div>
          </FormSection>
        )}
      </Modal>
    </div>
  );
}
