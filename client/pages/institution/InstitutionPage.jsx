import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchInstitution,
  updateInstitution,
  changeInstitutionStatus,
  clearError,
  selectInstitutionData,
  selectInstitutionStatus,
  selectInstitutionError,
} from "../../store/slices/institutionSlice";
import { usePermission } from "../../hooks/usePermission";
import { C } from "../../src/components/ui/token";
import { PageHeader } from "../../src/components/ui/PageHeader";
import { Button } from "../../src/components/ui/Button";
import { StatusChip } from "../../src/components/ui/StatusChip";
import { Modal } from "../../src/components/ui/Modal";
import { FormSection } from "../../src/components/ui/FormSection";
import { Input } from "../../src/components/ui/Input";
import { MetricTile } from "../../src/components/ui/MetricTile";
import { LoadingSkeleton } from "../../src/components/ui/LoadingSkeleton";
import { ErrorState } from "../../src/components/ui/ErrorState";
import { Bracket } from "../../src/components/ui/Bracket";
function DetailRow({ label, value, mono = false }) {
  return (
    <div
      className="grid items-center py-3 px-4"
      style={{
        gridTemplateColumns: "160px 1fr",
        borderBottom: `1px solid ${C.line}`,
      }}
    >
      <span className="f-sans text-xs" style={{ color: C.inkSoft }}>
        {label}
      </span>
      <span className={`text-sm ${mono ? "f-mono" : "f-sans"}`}>
        {value || "—"}
      </span>
    </div>
  );
}
export function InstitutionPage() {
  const dispatch = useDispatch();
  const can = usePermission();
  const institution = useSelector(selectInstitutionData);
  const status = useSelector(selectInstitutionStatus);
  const error = useSelector(selectInstitutionError);
  const [editOpen, setEditOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "" });
  const [formErrors, setFormErrors] = useState({});
  useEffect(() => {
    if (status === "idle") dispatch(fetchInstitution());
  }, [dispatch, status]);
  function openEdit() {
    setForm({
      name: institution.name,
      email: institution.email,
      phone: institution.phone,
    });
    setFormErrors({});
    dispatch(clearError());
    setEditOpen(true);
  }
  function validateForm() {
    const errors = {};
    if (!form.name.trim()) errors.name = "Institution name is required";
    if (!form.email.trim()) errors.email = "Email is required";
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  }
  async function handleUpdate() {
    if (!validateForm()) return;
    setSaving(true);
    const result = await dispatch(updateInstitution(form));
    setSaving(false);
    if (updateInstitution.fulfilled.match(result)) setEditOpen(false);
  }
  async function handleStatusChange() {
    const newStatus = institution.status === "active" ? "inactive" : "active";
    setSaving(true);
    const result = await dispatch(
      changeInstitutionStatus({ status: newStatus }),
    );
    setSaving(false);
    if (changeInstitutionStatus.fulfilled.match(result)) setStatusOpen(false);
  }
  if (status === "idle" || status === "loading") {
    return (
      <div>
        <PageHeader
          title="Institution"
          subtitle="Loading institution record…"
        />
        <LoadingSkeleton columns="160px 1fr" rows={5} />
      </div>
    );
  }
  if (status === "failed") {
    return (
      <div>
        <PageHeader title="Institution" />
        <ErrorState
          errorType={error}
          onRetry={() => dispatch(fetchInstitution())}
        />
      </div>
    );
  }
  return (
    <div>
      <PageHeader
        title="Institution"
        subtitle="Tenant identity and configuration"
        action={
          can("institute.update") && (
            <div className="flex gap-2">
              <Button variant="secondary" onClick={() => setStatusOpen(true)}>
                {institution.status === "active" ? "Deactivate" : "Activate"}
              </Button>
              <Button variant="primary" onClick={openEdit}>
                Edit details
              </Button>
            </div>
          )
        }
      />
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
        <MetricTile
          label="Status"
          value={institution.status === "active" ? "Active" : "Inactive"}
          tone={institution.status === "active" ? C.green : C.oxblood}
          mono={false}
        />
        <MetricTile
          label="Setup"
          value={institution.setupCompleted ? "Complete" : "Pending"}
          tone={institution.setupCompleted ? C.green : C.amber}
          mono={false}
        />
        <MetricTile
          label="Institution code"
          value={institution.institutionCode}
          tone={C.brass}
        />
      </div>
      <div className="mb-2 f-sans text-xs" style={{ color: C.inkSoft }}>
        INSTITUTION RECORD
      </div>
      <div style={{ border: `1px solid ${C.line}` }}>
        <DetailRow label="Institution name" value={institution.name} />
        <DetailRow
          label="Institution code"
          value={institution.institutionCode}
          mono
        />
        <DetailRow label="Email" value={institution.email} />
        <DetailRow label="Phone" value={institution.phone} />
        <DetailRow
          label="Status"
          value={<StatusChip status={institution.status} />}
        />
        <DetailRow
          label="Setup completed"
          value={institution.setupCompleted ? "Yes" : "No"}
        />
        <div
          className="grid items-center py-3 px-4"
          style={{ gridTemplateColumns: "160px 1fr" }}
        >
          <span className="f-sans text-xs" style={{ color: C.inkSoft }}>
            Institution ID
          </span>
          <div className="flex items-center gap-2">
            <span className="f-mono text-sm" style={{ color: C.inkSoft }}>
              {institution.institutionId}
            </span>
            <span className="f-sans text-xs" style={{ color: C.line }}>
              (read-only)
            </span>
          </div>
        </div>
        <div
          className="grid items-center py-3 px-4"
          style={{ gridTemplateColumns: "160px 1fr" }}
        >
          <span className="f-sans text-xs" style={{ color: C.inkSoft }}>
            Last updated
          </span>
          <span className="f-mono text-sm" style={{ color: C.inkSoft }}>
            {new Date(institution.updatedAt).toLocaleDateString(undefined, {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </span>
        </div>
      </div>
      <Modal
        open={editOpen}
        title="Edit institution details"
        onClose={() => setEditOpen(false)}
      >
        <FormSection title="Basic information">
          <Input
            label="Institution name"
            placeholder="e.g. Ashcroft Institute"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            error={formErrors.name}
          />
          <Input
            label="Email address"
            placeholder="admin@institution.edu"
            type="email"
            value={form.email}
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            error={formErrors.email}
          />
          <Input
            label="Phone number"
            placeholder="+92 300 0000000"
            value={form.phone}
            onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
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
          Institution code and ID are read-only after creation.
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
        open={statusOpen}
        title={
          institution.status === "active"
            ? "Deactivate institution"
            : "Activate institution"
        }
        onClose={() => setStatusOpen(false)}
        width={400}
      >
        <div
          className="f-sans text-sm mb-6"
          style={{ color: C.inkSoft, lineHeight: 1.6 }}
        >
          {institution.status === "active"
            ? "Deactivating this institution will make it unavailable to all users. Are you sure?"
            : "Reactivating this institution will restore access for all users. Continue?"}
        </div>
        <div
          className="flex justify-end gap-3 pt-4"
          style={{ borderTop: `1px solid ${C.line}` }}
        >
          <Button variant="secondary" onClick={() => setStatusOpen(false)}>
            Cancel
          </Button>
          <Button
            variant={institution.status === "active" ? "danger" : "primary"}
            onClick={handleStatusChange}
            disabled={saving}
          >
            {saving
              ? "Saving…"
              : institution.status === "active"
                ? "Yes, deactivate"
                : "Yes, activate"}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
