import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchStudents,
  fetchStudentEnrollments,
  createStudent,
  updateStudent,
  changeStudentStatus,
  createEnrollment,
  changeEnrollmentStatus,
  clearError,
  selectStudentsList,
  selectStudentsStatus,
  selectStudentsError,
  selectStudentEnrollments,
} from "../../store/slices/studentsSlice";
import {
  fetchClasses,
  selectClassesList,
} from "../../store/slices/classesSlice";
import {
  fetchAcademicYears,
  selectAcademicYearsList,
  selectActiveAcademicYear,
} from "../../store/slices/academicYearsSlice";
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
import { Select } from "../../src/components/ui/Select";
import { LoadingSkeleton } from "../../src/components/ui/LoadingSkeleton";
import { ErrorState } from "../../src/components/ui/ErrorState";
import { EmptyState } from "../../src/components/ui/EmptyState";
const PAGE_SIZE = 8;
const STATUS_FILTERS = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];
const ENROLLMENT_STATUS_OPTIONS = [
  { value: "active", label: "Active" },
  { value: "completed", label: "Completed" },
  { value: "transferred", label: "Transferred" },
  { value: "withdrawn", label: "Withdrawn" },
];
function EnrollmentHistory({ studentId }) {
  const dispatch = useDispatch();
  const can = usePermission();
  const years = useSelector(selectAcademicYearsList);
  const classes = useSelector(selectClassesList);
  const activeYear = useSelector(selectActiveAcademicYear);
  const enrollments = useSelector(selectStudentEnrollments(studentId));
  const [enrollOpen, setEnrollOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const [selEnrollment, setSelEnrollment] = useState(null);
  const [newStatus, setNewStatus] = useState("");
  const [saving, setSaving] = useState(false);
  const [enrollForm, setEnrollForm] = useState({
    academicYearId: "",
    classId: "",
  });
  const [enrollErrors, setEnrollErrors] = useState({});
  useEffect(() => {
    dispatch(fetchStudentEnrollments(studentId));
  }, [dispatch, studentId]);
  const classOptions = classes
    .filter(
      (c) =>
        c.status === "active" && c.academicYearId === enrollForm.academicYearId,
    )
    .map((c) => ({ value: c.classId, label: c.name }));
  const yearOptions = years.map((y) => ({
    value: y.academicYearId,
    label: y.label + (y.status === "active" ? " (active)" : ""),
  }));
  function validateEnroll() {
    const errors = {};
    if (!enrollForm.academicYearId)
      errors.academicYearId = "Academic year is required";
    if (!enrollForm.classId) errors.classId = "Class is required";
    setEnrollErrors(errors);
    return Object.keys(errors).length === 0;
  }
  async function handleEnroll() {
    if (!validateEnroll()) return;
    const year = years.find(
      (y) => y.academicYearId === enrollForm.academicYearId,
    );
    const cls = classes.find((c) => c.classId === enrollForm.classId);
    setSaving(true);
    const result = await dispatch(
      createEnrollment({
        studentId,
        academicYearId: enrollForm.academicYearId,
        classId: enrollForm.classId,
        academicYearLabel: year?.label || "",
        className: cls?.name || "",
      }),
    );
    setSaving(false);
    if (createEnrollment.fulfilled.match(result)) setEnrollOpen(false);
  }
  async function handleEnrollmentStatusChange() {
    if (!newStatus || newStatus === selEnrollment.status) {
      setStatusOpen(false);
      return;
    }
    setSaving(true);
    const result = await dispatch(
      changeEnrollmentStatus({
        studentId,
        studentEnrollmentId: selEnrollment.studentEnrollmentId,
        status: newStatus,
      }),
    );
    setSaving(false);
    if (changeEnrollmentStatus.fulfilled.match(result)) setStatusOpen(false);
  }
  return (
    <div className="mt-5">
      <div className="flex items-center justify-between mb-2">
        <div className="f-sans text-xs" style={{ color: C.inkSoft }}>
          ENROLLMENT HISTORY
        </div>
        {can("student.update") && (
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              setEnrollForm({
                academicYearId: activeYear?.academicYearId || "",
                classId: "",
              });
              setEnrollErrors({});
              setEnrollOpen(true);
            }}
          >
            Enroll
          </Button>
        )}
      </div>

      {enrollments.length === 0 ? (
        <div
          className="f-sans text-xs py-4 text-center"
          style={{ color: C.inkSoft, border: `1px solid ${C.line}` }}
        >
          No enrollment records
        </div>
      ) : (
        <div style={{ border: `1px solid ${C.line}` }}>
          <div
            className="grid text-xs px-4 py-2 f-sans"
            style={{
              gridTemplateColumns: "1fr 1fr 1fr 100px",
              background: C.paperDeep,
              color: C.inkSoft,
              borderBottom: `1px solid ${C.line}`,
            }}
          >
            <div>Academic year</div>
            <div>Class</div>
            <div>Status</div>
            <div></div>
          </div>
          {enrollments.map((e, i) => (
            <div
              key={e.studentEnrollmentId}
              className="grid px-4 py-2.5 text-sm items-center f-sans"
              style={{
                gridTemplateColumns: "1fr 1fr 1fr 100px",
                borderBottom:
                  i < enrollments.length - 1 ? `1px solid ${C.line}` : "none",
              }}
            >
              <span>{e.academicYearLabel}</span>
              <span className="text-xs">{e.className}</span>
              <StatusChip status={e.status} />
              {can("student.update") && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setSelEnrollment(e);
                    setNewStatus(e.status);
                    setStatusOpen(true);
                  }}
                >
                  Change
                </Button>
              )}
            </div>
          ))}
        </div>
      )}
      <Modal
        open={enrollOpen}
        title="Enroll student"
        onClose={() => setEnrollOpen(false)}
        width={420}
      >
        <FormSection title="Enrollment details">
          <Select
            label="Academic year"
            value={enrollForm.academicYearId}
            onChange={(e) =>
              setEnrollForm((f) => ({
                ...f,
                academicYearId: e.target.value,
                classId: "",
              }))
            }
            options={yearOptions}
            error={enrollErrors.academicYearId}
          />
          <Select
            label="Class"
            value={enrollForm.classId}
            onChange={(e) =>
              setEnrollForm((f) => ({ ...f, classId: e.target.value }))
            }
            options={classOptions}
            error={enrollErrors.classId}
            hint={
              !enrollForm.academicYearId ? "Select an academic year first" : ""
            }
          />
        </FormSection>
        <div
          className="flex justify-end gap-3 pt-4"
          style={{ borderTop: `1px solid ${C.line}` }}
        >
          <Button variant="secondary" onClick={() => setEnrollOpen(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleEnroll} disabled={saving}>
            {saving ? "Enrolling…" : "Enroll"}
          </Button>
        </div>
      </Modal>
      <Modal
        open={statusOpen}
        title="Change enrollment status"
        onClose={() => setStatusOpen(false)}
        width={400}
      >
        {selEnrollment && (
          <>
            <div
              className="mb-4 p-3"
              style={{ background: C.paperDeep, border: `1px solid ${C.line}` }}
            >
              <div
                className="f-sans text-xs mb-0.5"
                style={{ color: C.inkSoft }}
              >
                {selEnrollment.academicYearLabel}
              </div>
              <div className="f-sans text-sm font-medium">
                {selEnrollment.className}
              </div>
              <div className="mt-1">
                <StatusChip status={selEnrollment.status} />
              </div>
            </div>
            <FormSection>
              <Select
                label="New status"
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
                options={ENROLLMENT_STATUS_OPTIONS}
              />
            </FormSection>
            <div
              className="flex justify-end gap-3 pt-4"
              style={{ borderTop: `1px solid ${C.line}` }}
            >
              <Button variant="secondary" onClick={() => setStatusOpen(false)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                onClick={handleEnrollmentStatusChange}
                disabled={saving}
              >
                {saving ? "Saving…" : "Save"}
              </Button>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}
export function StudentsPage() {
  const dispatch = useDispatch();
  const can = usePermission();
  const students = useSelector(selectStudentsList);
  const fetchStatus = useSelector(selectStudentsStatus);
  const error = useSelector(selectStudentsError);
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [detailOpen, setDetailOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [saving, setSaving] = useState(false);
  const emptyProfile = {
    institutionalId: "",
    name: "",
    dateOfBirth: "",
    phone: "",
    email: "",
    address: "",
  };
  const [form, setForm] = useState(emptyProfile);
  const [formErrors, setFormErrors] = useState({});
  useEffect(() => {
    if (fetchStatus === "idle") dispatch(fetchStudents());
    dispatch(fetchClasses());
    dispatch(fetchAcademicYears());
  }, [dispatch, fetchStatus]);
  const filtered = students.filter(
    (s) => statusFilter === "all" || s.status === statusFilter,
  );
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  function validateForm() {
    const errors = {};
    if (!form.institutionalId.trim())
      errors.institutionalId = "Student ID is required";
    if (!form.name.trim()) errors.name = "Name is required";
    if (!form.dateOfBirth) errors.dateOfBirth = "Date of birth is required";
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  }
  function openCreate() {
    setForm(emptyProfile);
    setFormErrors({});
    dispatch(clearError());
    setCreateOpen(true);
  }
  async function handleCreate() {
    if (!validateForm()) return;
    setSaving(true);
    const result = await dispatch(
      createStudent({
        institutionalId: form.institutionalId,
        name: form.name,
        dateOfBirth: form.dateOfBirth,
        contactInformation: {
          phone: form.phone,
          email: form.email,
          address: form.address,
        },
      }),
    );
    setSaving(false);
    if (createStudent.fulfilled.match(result)) setCreateOpen(false);
  }
  function openEdit(student) {
    setSelected(student);
    setForm({
      institutionalId: student.institutionalId,
      name: student.name,
      dateOfBirth: student.dateOfBirth,
      phone: student.contactInformation?.phone || "",
      email: student.contactInformation?.email || "",
      address: student.contactInformation?.address || "",
    });
    setFormErrors({});
    dispatch(clearError());
    setEditOpen(true);
  }
  async function handleUpdate() {
    if (!validateForm()) return;
    setSaving(true);
    const result = await dispatch(
      updateStudent({
        studentId: selected.studentId,
        name: form.name,
        dateOfBirth: form.dateOfBirth,
        contactInformation: {
          phone: form.phone,
          email: form.email,
          address: form.address,
        },
      }),
    );
    setSaving(false);
    if (updateStudent.fulfilled.match(result)) setEditOpen(false);
  }
  function openStatus(student) {
    setSelected(student);
    dispatch(clearError());
    setStatusOpen(true);
  }
  async function handleStatusChange() {
    const newStatus = selected.status === "active" ? "inactive" : "active";
    setSaving(true);
    const result = await dispatch(
      changeStudentStatus({ studentId: selected.studentId, status: newStatus }),
    );
    setSaving(false);
    if (changeStudentStatus.fulfilled.match(result)) setStatusOpen(false);
  }
  function openDetail(student) {
    setSelected(student);
    setDetailOpen(true);
  }
  const columns = [
    {
      key: "institutionalId",
      label: "Student ID",
      width: "120px",
      render: (v) => <span className="f-mono text-xs">{v}</span>,
    },
    {
      key: "name",
      label: "Name",
      width: "1.4fr",
      render: (v, row) => (
        <button
          className="f-sans text-sm font-medium text-left"
          style={{
            color: C.brass,
            background: "none",
            border: "none",
            cursor: "pointer",
          }}
          onClick={() => openDetail(row)}
        >
          {v}
        </button>
      ),
    },
    {
      key: "dateOfBirth",
      label: "Date of birth",
      width: "120px",
      render: (v) => (
        <span className="f-mono text-xs">
          {v ? new Date(v).toLocaleDateString() : "—"}
        </span>
      ),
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
      width: "160px",
      render: (_, row) => (
        <div className="flex gap-2">
          {can("student.update") && (
            <Button size="sm" variant="ghost" onClick={() => openEdit(row)}>
              Edit
            </Button>
          )}
          {can("student.update") && (
            <Button size="sm" variant="ghost" onClick={() => openStatus(row)}>
              {row.status === "active" ? "Deactivate" : "Activate"}
            </Button>
          )}
        </div>
      ),
    },
  ];
  if (fetchStatus === "idle" || fetchStatus === "loading") {
    return (
      <div>
        <PageHeader title="Students" subtitle="Loading students…" />
        <LoadingSkeleton columns="120px 1.4fr 120px 100px 160px" rows={5} />
      </div>
    );
  }
  if (fetchStatus === "failed") {
    return (
      <div>
        <PageHeader title="Students" />
        <ErrorState
          errorType={error}
          onRetry={() => dispatch(fetchStudents())}
        />
      </div>
    );
  }
  return (
    <div>
      <PageHeader
        title="Students"
        subtitle="Personal information and enrollment history are separate"
        action={
          can("student.create") && (
            <Button variant="primary" onClick={openCreate}>
              Add student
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
          title="No students found"
          description="Add a student to get started."
          action={can("student.create") ? "Add student" : undefined}
          onAction={can("student.create") ? openCreate : undefined}
        />
      ) : (
        <>
          <LedgerTable
            columns={columns}
            rows={paginated.map((s) => ({ ...s, id: s.studentId }))}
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
        open={detailOpen}
        title={selected?.name || "Student detail"}
        onClose={() => setDetailOpen(false)}
        width={560}
      >
        {selected && (
          <>
            <FormSection title="Personal information">
              {[
                {
                  label: "Student ID",
                  value: selected.institutionalId,
                  mono: true,
                },
                { label: "Name", value: selected.name, mono: false },
                {
                  label: "Date of birth",
                  value: new Date(selected.dateOfBirth).toLocaleDateString(),
                  mono: true,
                },
                {
                  label: "Phone",
                  value: selected.contactInformation?.phone,
                  mono: true,
                },
                {
                  label: "Email",
                  value: selected.contactInformation?.email,
                  mono: false,
                },
                {
                  label: "Address",
                  value: selected.contactInformation?.address,
                  mono: false,
                },
              ].map((row) => (
                <div
                  key={row.label}
                  className="grid"
                  style={{ gridTemplateColumns: "140px 1fr" }}
                >
                  <span className="f-sans text-xs" style={{ color: C.inkSoft }}>
                    {row.label}
                  </span>
                  <span className={`text-sm ${row.mono ? "f-mono" : "f-sans"}`}>
                    {row.value || "—"}
                  </span>
                </div>
              ))}
              <div
                className="grid"
                style={{ gridTemplateColumns: "140px 1fr" }}
              >
                <span className="f-sans text-xs" style={{ color: C.inkSoft }}>
                  Status
                </span>
                <StatusChip status={selected.status} />
              </div>
            </FormSection>
            <EnrollmentHistory studentId={selected.studentId} />
          </>
        )}
      </Modal>
      <Modal
        open={createOpen}
        title="Add student"
        onClose={() => setCreateOpen(false)}
      >
        <FormSection title="Personal information">
          <Input
            label="Student ID"
            placeholder="e.g. STU-099"
            value={form.institutionalId}
            onChange={(e) =>
              setForm((f) => ({ ...f, institutionalId: e.target.value }))
            }
            error={formErrors.institutionalId}
          />
          <Input
            label="Full name"
            placeholder="As per official record"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            error={formErrors.name}
          />
          <Input
            label="Date of birth"
            type="date"
            value={form.dateOfBirth}
            onChange={(e) =>
              setForm((f) => ({ ...f, dateOfBirth: e.target.value }))
            }
            error={formErrors.dateOfBirth}
          />
        </FormSection>
        <FormSection title="Contact information">
          <Input
            label="Phone"
            placeholder="+92 300 0000000"
            value={form.phone}
            onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
          />
          <Input
            label="Email"
            type="email"
            placeholder="student@example.com"
            value={form.email}
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
          />
          <Input
            label="Address"
            placeholder="Street, City"
            value={form.address}
            onChange={(e) =>
              setForm((f) => ({ ...f, address: e.target.value }))
            }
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
          Enrollment (class and academic year) is managed separately after the
          student is created.
        </div>
        <div
          className="flex justify-end gap-3 pt-4"
          style={{ borderTop: `1px solid ${C.line}` }}
        >
          <Button variant="secondary" onClick={() => setCreateOpen(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleCreate} disabled={saving}>
            {saving ? "Adding…" : "Add student"}
          </Button>
        </div>
      </Modal>
      <Modal
        open={editOpen}
        title="Edit student"
        onClose={() => setEditOpen(false)}
      >
        <FormSection title="Personal information">
          <Input
            label="Full name"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            error={formErrors.name}
          />
          <Input
            label="Date of birth"
            type="date"
            value={form.dateOfBirth}
            onChange={(e) =>
              setForm((f) => ({ ...f, dateOfBirth: e.target.value }))
            }
            error={formErrors.dateOfBirth}
          />
        </FormSection>
        <FormSection title="Contact information">
          <Input
            label="Phone"
            value={form.phone}
            onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
          />
          <Input
            label="Email"
            type="email"
            value={form.email}
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
          />
          <Input
            label="Address"
            value={form.address}
            onChange={(e) =>
              setForm((f) => ({ ...f, address: e.target.value }))
            }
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
            ? "Deactivate student"
            : "Activate student"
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
                ? `Deactivating "${selected.name}" will make their record unavailable. Continue?`
                : `Reactivating "${selected.name}" will restore their record. Continue?`}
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
