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
  selectStudentEnrollmentsStatus,
} from "../../store/slices/studentsSlice";
import {
  fetchClasses,
  selectClassesList,
  selectClassesStatus,
} from "../../store/slices/classesSlice";
import {
  fetchDepartments,
  selectDepartmentsList,
  selectDepartmentsStatus,
} from "../../store/slices/departmentsSlice";
import {
  fetchAcademicYears,
  selectAcademicYearsList,
  selectAcademicYearsStatus,
  selectActiveAcademicYear,
} from "../../store/slices/academicYearsSlice";
import { addToast } from "../../store/slices/toastSlice";
import { describeError } from "../../services/errorType";
import { formatDate, todayISO } from "../../services/format";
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
import { Select } from "../../src/components/ui/Select";
import { LoadingSkeleton } from "../../src/components/ui/LoadingSkeleton";
import { ErrorState } from "../../src/components/ui/ErrorState";
import { EmptyState } from "../../src/components/ui/EmptyState";

const PHONE_RE = /^\+?[\d\s\-()]{7,15}$/;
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
const EMPTY_PROFILE = { name: "", dateOfBirth: "", contactInformation: "" };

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

function EnrollmentHistory({ institutionalId, studentActive }) {
  const dispatch = useDispatch();
  const can = usePermission();
  const canEnroll = can("studentenrollment.create");
  const canChange = can("studentenrollment.update");
  const years = useSelector(selectAcademicYearsList);
  const classes = useSelector(selectClassesList);
  const departments = useSelector(selectDepartmentsList);
  const activeYear = useSelector(selectActiveAcademicYear);
  const enrollments = useSelector(selectStudentEnrollments(institutionalId));
  const loadStatus = useSelector(
    selectStudentEnrollmentsStatus(institutionalId),
  );

  const [enrollOpen, setEnrollOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const [selEnrollment, setSelEnrollment] = useState(null);
  const [newStatus, setNewStatus] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [enrollForm, setEnrollForm] = useState({
    academicYear: "",
    classId: "",
  });
  const [enrollErrors, setEnrollErrors] = useState({});

  useEffect(() => {
    dispatch(fetchStudentEnrollments(institutionalId));
  }, [dispatch, institutionalId]);

  const classOptions = classes
    .filter(
      (c) =>
        c.status === "active" &&
        c.academicYearLabel === enrollForm.academicYear,
    )
    .map((c) => ({
      value: c.classId,
      label: `${c.name} · ${c.departmentName}`,
    }));
  const yearOptions = years.map((y) => ({
    value: y.label,
    label: y.label + (y.status === "active" ? " (active)" : ""),
  }));

  function validateEnroll() {
    const errors = {};
    if (!enrollForm.academicYear)
      errors.academicYear = "Academic year is required";
    if (!enrollForm.classId) errors.classId = "Class is required";
    setEnrollErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleEnroll() {
    if (!validateEnroll()) return;
    const cls = classes.find((c) => c.classId === enrollForm.classId);
    const dept = departments.find((d) => d.name === cls?.departmentName);
    if (!cls || !dept) {
      setError(
        "Could not work out the department for this class. Reload the page and try again.",
      );
      return;
    }
    setSaving(true);
    setError(null);
    const result = await dispatch(
      createEnrollment({
        institutionalId,
        departmentCode: dept.departmentCode,
        academicYear: enrollForm.academicYear,
        className: cls.name,
      }),
    );
    setSaving(false);
    if (createEnrollment.fulfilled.match(result)) {
      setEnrollOpen(false);
      dispatch(addToast({ type: "success", message: "Student enrolled." }));
    } else {
      const already = enrollments.find(
        (e) =>
          e.academicYear === enrollForm.academicYear && e.status === "active",
      );
      setError(
        result.payload?.errorType === "Conflict" && already
          ? `This student is already actively enrolled in ${already.className} for ${already.academicYear}. Change that enrollment's status first.`
          : describeError(result.payload),
      );
    }
  }

  async function handleEnrollmentStatusChange() {
    if (!newStatus || newStatus === selEnrollment.status) {
      setStatusOpen(false);
      return;
    }
    setSaving(true);
    setError(null);
    const result = await dispatch(
      changeEnrollmentStatus({
        institutionalId,
        academicYear: selEnrollment.academicYear,
        currentStatus: selEnrollment.status,
        status: newStatus,
      }),
    );
    setSaving(false);
    if (changeEnrollmentStatus.fulfilled.match(result)) {
      setStatusOpen(false);
      dispatch(
        addToast({ type: "success", message: "Enrollment status updated." }),
      );
    } else setError(describeError(result.payload));
  }

  return (
    <div className="mt-5">
      <div className="flex items-center justify-between mb-2">
        <div className="f-sans text-xs" style={{ color: C.inkSoft }}>
          ENROLLMENT HISTORY
        </div>
        {canEnroll && studentActive && (
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              setEnrollForm({
                academicYear: activeYear?.label || "",
                classId: "",
              });
              setEnrollErrors({});
              setError(null);
              setEnrollOpen(true);
            }}
          >
            Enroll
          </Button>
        )}
      </div>

      {!studentActive &&
        (can("studentenrollment.create") ||
          can("studentenrollment.update")) && (
          <div
            className="f-sans text-xs px-3 py-2.5 mb-3"
            style={{
              background: C.paperDeep,
              color: C.inkSoft,
              borderLeft: `3px solid ${C.amber}`,
            }}
          >
            This student is inactive. Activate them to enroll them in a class.
          </div>
        )}

      {loadStatus === "idle" || loadStatus === "loading" ? (
        <div
          className="f-sans text-xs py-4 text-center"
          style={{ color: C.inkSoft, border: `1px solid ${C.line}` }}
        >
          Loading enrollments…
        </div>
      ) : loadStatus === "failed" ? (
        <div
          className="f-sans text-xs py-4 text-center"
          style={{ color: C.oxblood, border: `1px solid ${C.line}` }}
        >
          Could not load enrollments.{" "}
          <button
            onClick={() => dispatch(fetchStudentEnrollments(institutionalId))}
            style={{
              color: C.brass,
              background: "none",
              border: "none",
              cursor: "pointer",
            }}
          >
            Retry
          </button>
        </div>
      ) : enrollments.length === 0 ? (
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
              gridTemplateColumns: "1fr 1.2fr 1fr 90px",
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
              key={`${e.academicYear}-${e.className}-${e.status}-${i}`}
              className="grid px-4 py-2.5 text-sm items-center f-sans"
              style={{
                gridTemplateColumns: "1fr 1.2fr 1fr 90px",
                borderBottom:
                  i < enrollments.length - 1 ? `1px solid ${C.line}` : "none",
              }}
            >
              <span className="f-mono text-xs">{e.academicYear}</span>
              <span className="text-xs">{e.className}</span>
              <StatusChip status={e.status} />
              {canChange && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setSelEnrollment(e);
                    setNewStatus(e.status);
                    setError(null);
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
        width={440}
      >
        {error && <Banner>{error}</Banner>}
        <FormSection title="Enrollment details">
          <Select
            label="Academic year"
            value={enrollForm.academicYear}
            onChange={(e) =>
              setEnrollForm((f) => ({
                ...f,
                academicYear: e.target.value,
                classId: "",
              }))
            }
            options={yearOptions}
            error={enrollErrors.academicYear}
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
              !enrollForm.academicYear
                ? "Select an academic year first"
                : classOptions.length === 0
                  ? "No active class exists for this academic year."
                  : "Only active classes in that year are listed"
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
        width={420}
      >
        {selEnrollment && (
          <>
            {error && <Banner>{error}</Banner>}
            <div
              className="mb-4 p-3"
              style={{ background: C.paperDeep, border: `1px solid ${C.line}` }}
            >
              <div
                className="f-mono text-xs mb-0.5"
                style={{ color: C.inkSoft }}
              >
                {selEnrollment.academicYear}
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
  const canEnroll =
    can("studentenrollment.create") || can("studentenrollment.update");
  const students = useSelector(selectStudentsList);
  const fetchStatus = useSelector(selectStudentsStatus);
  const error = useSelector(selectStudentsError);
  const classesStatus = useSelector(selectClassesStatus);
  const departmentsStatus = useSelector(selectDepartmentsStatus);
  const yearsStatus = useSelector(selectAcademicYearsStatus);

  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [detailOpen, setDetailOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(EMPTY_PROFILE);
  const [formErrors, setFormErrors] = useState({});
  const [formError, setFormError] = useState(null);

  useListLoader(fetchStudents, fetchStatus);
  useEffect(() => {
    if (!canEnroll) return;
    if (classesStatus === "idle") dispatch(fetchClasses());
    if (departmentsStatus === "idle") dispatch(fetchDepartments());
    if (yearsStatus === "idle") dispatch(fetchAcademicYears());
  }, [dispatch, canEnroll, classesStatus, departmentsStatus, yearsStatus]);

  const q = search.trim().toLowerCase();
  const filtered = students.filter((s) => {
    if (statusFilter !== "all" && s.status !== statusFilter) return false;
    if (
      q &&
      !s.name.toLowerCase().includes(q) &&
      !s.institutionalId.toLowerCase().includes(q)
    )
      return false;
    return true;
  });
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const current = selected
    ? students.find((s) => s.institutionalId === selected.institutionalId) ||
      selected
    : null;

  function validateForm() {
    const errors = {};
    if (!form.name.trim()) errors.name = "Name is required";
    if (!form.dateOfBirth) errors.dateOfBirth = "Date of birth is required";
    else if (form.dateOfBirth > todayISO())
      errors.dateOfBirth = "Date of birth cannot be in the future";
    if (!form.contactInformation.trim())
      errors.contactInformation = "A phone number is required";
    else if (!PHONE_RE.test(form.contactInformation.trim()))
      errors.contactInformation =
        "Enter 7–15 digits; spaces, dashes, brackets and a leading + are allowed";
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  }

  function openCreate() {
    setForm(EMPTY_PROFILE);
    setFormErrors({});
    setFormError(null);
    dispatch(clearError());
    setCreateOpen(true);
  }

  async function handleCreate() {
    if (!validateForm()) return;
    setSaving(true);
    setFormError(null);
    const result = await dispatch(
      createStudent({
        name: form.name.trim(),
        dateOfBirth: form.dateOfBirth,
        contactInformation: form.contactInformation.trim(),
      }),
    );
    setSaving(false);
    if (createStudent.fulfilled.match(result)) {
      setCreateOpen(false);
      dispatch(
        addToast({
          type: "success",
          message: "Student added. Their ID is shown in the list.",
        }),
      );
    } else setFormError(describeError(result.payload));
  }

  function openEdit(student) {
    setSelected(student);
    setForm({
      name: student.name,
      dateOfBirth: student.dateOfBirth,
      contactInformation: student.contactInformation,
    });
    setFormErrors({});
    setFormError(null);
    setEditOpen(true);
  }

  async function handleUpdate() {
    if (!validateForm()) return;
    setSaving(true);
    setFormError(null);
    const result = await dispatch(
      updateStudent({
        institutionalId: selected.institutionalId,
        name: form.name.trim(),
        dateOfBirth: form.dateOfBirth,
        contactInformation: form.contactInformation.trim(),
      }),
    );
    setSaving(false);
    if (updateStudent.fulfilled.match(result)) {
      setEditOpen(false);
      dispatch(addToast({ type: "success", message: "Student updated." }));
    } else setFormError(describeError(result.payload));
  }

  function openStatus(student) {
    setSelected(student);
    setFormError(null);
    setStatusOpen(true);
  }

  async function handleStatusChange() {
    const newStatus = current.status === "active" ? "inactive" : "active";
    setSaving(true);
    setFormError(null);
    const result = await dispatch(
      changeStudentStatus({
        institutionalId: current.institutionalId,
        status: newStatus,
      }),
    );
    setSaving(false);
    if (changeStudentStatus.fulfilled.match(result)) {
      setStatusOpen(false);
      dispatch(
        addToast({
          type: "success",
          message: `Student ${newStatus === "active" ? "activated" : "deactivated"}.`,
        }),
      );
    } else setFormError(describeError(result.payload));
  }

  const columns = [
    {
      key: "institutionalId",
      label: "Student ID",
      width: "150px",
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
          onClick={() => {
            setSelected(row);
            setDetailOpen(true);
          }}
        >
          {v}
        </button>
      ),
    },
    {
      key: "dateOfBirth",
      label: "Date of birth",
      width: "130px",
      render: (v) => <span className="f-mono text-xs">{formatDate(v)}</span>,
    },
    {
      key: "contactInformation",
      label: "Phone",
      width: "140px",
      render: (v) => <span className="f-mono text-xs">{v || "—"}</span>,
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
      width: "150px",
      render: (_, row) =>
        can("student.update") ? (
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
        <PageHeader title="Students" subtitle="Loading students…" />
        <LoadingSkeleton
          columns="150px 1.4fr 130px 140px 100px 150px"
          rows={5}
        />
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

  const profileFields = (
    <FormSection title="Student details">
      <Input
        label="Full name"
        placeholder="e.g. Rahul Sharma"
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
      <Input
        label="Contact phone"
        placeholder="e.g. +91 98765 43210"
        value={form.contactInformation}
        onChange={(e) =>
          setForm((f) => ({ ...f, contactInformation: e.target.value }))
        }
        error={formErrors.contactInformation}
        hint="One phone number"
      />
    </FormSection>
  );

  return (
    <div>
      <PageHeader
        title="Students"
        subtitle="Personal details and enrollment history are managed separately"
        action={
          can("student.create") && (
            <Button variant="primary" onClick={openCreate}>
              Add student
            </Button>
          )
        }
      />

      <div className="flex flex-wrap items-end gap-6 mb-4">
        <FilterChips
          options={STATUS_FILTERS}
          active={statusFilter}
          onChange={(v) => {
            setStatusFilter(v);
            setPage(1);
          }}
        />
        <div style={{ width: 260 }}>
          <Input
            placeholder="Search by name or ID"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
      </div>

      {paginated.length === 0 ? (
        <EmptyState
          title="No students found"
          description={
            q
              ? "No student matches this search."
              : "Add a student to get started."
          }
          action={can("student.create") && !q ? "Add student" : undefined}
          onAction={can("student.create") && !q ? openCreate : undefined}
        />
      ) : (
        <>
          <LedgerTable
            columns={columns}
            rows={paginated.map((s) => ({ ...s, id: s.institutionalId }))}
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
        title={current?.name || "Student"}
        onClose={() => setDetailOpen(false)}
        width={560}
      >
        {current && (
          <>
            <FormSection title="Personal information">
              {[
                {
                  label: "Student ID",
                  value: current.institutionalId,
                  mono: true,
                },
                {
                  label: "Date of birth",
                  value: formatDate(current.dateOfBirth),
                  mono: true,
                },
                {
                  label: "Phone",
                  value: current.contactInformation || "—",
                  mono: true,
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
                    {row.value}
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
                <StatusChip status={current.status} />
              </div>
            </FormSection>
            <EnrollmentHistory
              institutionalId={current.institutionalId}
              studentActive={current.status === "active"}
            />
          </>
        )}
      </Modal>

      <Modal
        open={createOpen}
        title="Add student"
        onClose={() => setCreateOpen(false)}
      >
        {formError && <Banner>{formError}</Banner>}
        {profileFields}
        <div
          className="f-sans text-xs px-3 py-2.5 mb-4"
          style={{
            background: C.paperDeep,
            color: C.inkSoft,
            borderLeft: `3px solid ${C.line}`,
          }}
        >
          The student ID is generated automatically. Enroll the student in a
          class afterwards from their record.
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
        {formError && <Banner>{formError}</Banner>}
        {profileFields}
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
          current?.status === "active"
            ? "Deactivate student"
            : "Activate student"
        }
        onClose={() => setStatusOpen(false)}
        width={420}
      >
        {current && (
          <>
            {formError && <Banner>{formError}</Banner>}
            <div
              className="f-sans text-sm mb-6"
              style={{ color: C.inkSoft, lineHeight: 1.6 }}
            >
              {current.status === "active"
                ? `Deactivating ${current.name} means they can no longer be enrolled or charged fees. Continue?`
                : `Reactivating ${current.name} will restore their record. Continue?`}
            </div>
            <div
              className="flex justify-end gap-3 pt-4"
              style={{ borderTop: `1px solid ${C.line}` }}
            >
              <Button variant="secondary" onClick={() => setStatusOpen(false)}>
                Cancel
              </Button>
              <Button
                variant={current.status === "active" ? "danger" : "primary"}
                onClick={handleStatusChange}
                disabled={saving}
              >
                {saving
                  ? "Saving…"
                  : current.status === "active"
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
