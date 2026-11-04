import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchInstitution,
  updateInstitution,
  clearError,
  selectInstitutionData,
  selectInstitutionStatus,
  selectInstitutionError,
} from "../../store/slices/institutionSlice";
import { addToast } from "../../store/slices/toastSlice";
import { describeError } from "../../services/errorType";
import { formatDate, localDay } from "../../services/format";
import { usePermission } from "../../hooks/usePermission";
import { useListLoader } from "../../hooks/listLoader";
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

const PHONE_RE = /^\+?[\d\s\-()]{7,15}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "" });
  const [formErrors, setFormErrors] = useState({});
  const [formError, setFormError] = useState(null);

  useListLoader(fetchInstitution, status);

  function openEdit() {
    setForm({
      name: institution.name,
      email: institution.email,
      phone: institution.phone,
    });
    setFormErrors({});
    setFormError(null);
    dispatch(clearError());
    setEditOpen(true);
  }

  function validateForm() {
    const errors = {};
    if (!form.name.trim()) errors.name = "Institution name is required";
    if (!form.email.trim()) errors.email = "Email is required";
    else if (!EMAIL_RE.test(form.email.trim()))
      errors.email = "Enter a valid email address";
    if (!form.phone.trim()) errors.phone = "Phone number is required";
    else if (!PHONE_RE.test(form.phone.trim()))
      errors.phone =
        "Enter 7–15 digits; spaces, dashes, brackets and a leading + are allowed";
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleUpdate() {
    if (!validateForm()) return;
    setSaving(true);
    setFormError(null);
    const result = await dispatch(
      updateInstitution({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
      }),
    );
    setSaving(false);
    if (updateInstitution.fulfilled.match(result)) {
      setEditOpen(false);
      dispatch(
        addToast({ type: "success", message: "Institution details updated." }),
      );
    } else {
      setFormError(
        result.payload?.errorType === "MissingCode"
          ? result.payload.message
          : describeError(result.payload, {
              Forbidden: "Only the owner can change institution details.",
            }),
      );
    }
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
        {error === "MissingCode" ? (
          <div
            className="f-sans text-sm py-8 px-6"
            style={{
              border: `1px solid ${C.line}`,
              borderTop: `3px solid ${C.amber}`,
              background: "#FDF8EE",
              color: C.ink,
              lineHeight: 1.6,
            }}
          >
            The institute code is not stored in this browser, so the institution
            record cannot be looked up. Sign out and sign in again, then open
            this page.
          </div>
        ) : (
          <ErrorState
            errorType={error}
            onRetry={() => dispatch(fetchInstitution())}
          />
        )}
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Institution"
        subtitle="Tenant identity and contact details"
        action={
          can("institution.update") && (
            <Button variant="primary" onClick={openEdit}>
              Edit details
            </Button>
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
        {institution.setupCompleted !== null && (
          <MetricTile
            label="Setup"
            value={institution.setupCompleted ? "Complete" : "Pending"}
            tone={institution.setupCompleted ? C.green : C.amber}
            mono={false}
          />
        )}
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
        <DetailRow label="Phone" value={institution.phone} mono />
        <DetailRow
          label="Status"
          value={<StatusChip status={institution.status} />}
        />
        {institution.updatedAt && (
          <DetailRow
            label="Last updated"
            value={formatDate(localDay(institution.updatedAt))}
            mono
          />
        )}
      </div>

      <div
        className="f-sans text-xs px-3 py-2.5 mt-4"
        style={{
          background: C.paperDeep,
          color: C.inkSoft,
          borderLeft: `3px solid ${C.line}`,
          maxWidth: 560,
        }}
      >
        The institution code identifies your institute at sign-in and cannot be
        changed. An institution cannot be deactivated from here.
      </div>

      <Modal
        open={editOpen}
        title="Edit institution details"
        onClose={() => setEditOpen(false)}
      >
        {formError && (
          <div
            className="f-sans text-xs px-3 py-2.5 mb-4"
            style={{
              background: "#F5EAEA",
              color: C.oxblood,
              borderLeft: `3px solid ${C.oxblood}`,
            }}
          >
            {formError}
          </div>
        )}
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
            placeholder="e.g. +91 98765 43210"
            value={form.phone}
            onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
            error={formErrors.phone}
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
    </div>
  );
}
