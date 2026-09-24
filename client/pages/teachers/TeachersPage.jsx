import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchTeachers,
  fetchTeacherAssignments,
  createTeacher,
  updateTeacher,
  changeTeacherStatus,
  createAssignment,
  changeAssignmentStatus,
  clearError,
  selectTeachersList,
  selectTeachersStatus,
  selectTeachersError,
  selectTeacherAssignments,
} from "../../store/slices/teachersSlice";
import {
  fetchClasses,
  selectClassesList,
} from "../../store/slices/classesSlice";
import {
  fetchSubjects,
  selectSubjectsList,
} from "../../store/slices/subjectsSlice";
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
function TeacherAssignments({ teacherId }) {
  const dispatch = useDispatch();
  const can = usePermission();
  const classes = useSelector(selectClassesList);
  const subjects = useSelector(selectSubjectsList);
  const years = useSelector(selectAcademicYearsList);
  const activeYear = useSelector(selectActiveAcademicYear);
  const assignments = useSelector(selectTeacherAssignments(teacherId));
  const [assignOpen, setAssignOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const [selAssign, setSelAssign] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    academicYearId: "",
    classId: "",
    subjectId: "",
  });
  const [formErrors, setFormErrors] = useState({});

  useEffect(() => {
    dispatch(fetchTeacherAssignments(teacherId));
  }, [dispatch, teacherId]);
  const yearOptions = years.map((y) => ({
    value: y.academicYearId,
    label: y.label + (y.status === "active" ? " (active)" : ""),
  }));
  const classOptions = classes
    .filter(
      (c) => c.status === "active" && c.academicYearId === form.academicYearId,
    )
    .map((c) => ({ value: c.classId, label: c.name }));
  const subjectOptions = subjects
    .filter((s) => s.status === "active")
    .map((s) => ({ value: s.subjectId, label: s.name }));
  function validateForm() {
    const errors = {};
    if (!form.academicYearId)
      errors.academicYearId = "Academic year is required";
    if (!form.classId) errors.classId = "Class is required";
    if (!form.subjectId) errors.subjectId = "Subject is required";
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  }
  async function handleAssign() {
    if (!validateForm()) return;
    const year = years.find((y) => y.academicYearId === form.academicYearId);
    const cls = classes.find((c) => c.classId === form.classId);
    const subject = subjects.find((s) => s.subjectId === form.subjectId);
    setSaving(true);
    const result = await dispatch(
      createAssignment({
        teacherId,
        classId: form.classId,
        subjectId: form.subjectId,
        academicYearId: form.academicYearId,
        className: cls?.name || "",
        subjectName: subject?.name || "",
        academicYearLabel: year?.label || "",
      }),
    );
    setSaving(false);
    if (createAssignment.fulfilled.match(result)) setAssignOpen(false);
  }
  async function handleStatusChange(newStatus) {
    setSaving(true);
    const result = await dispatch(
      changeAssignmentStatus({
        teacherId,
        teacherAssignmentId: selAssign.teacherAssignmentId,
        status: newStatus,
      }),
    );
    setSaving(false);
    if (changeAssignmentStatus.fulfilled.match(result)) setStatusOpen(false);
  }
  return (
    <div className="mt-5">
      <div className="flex items-center justify-between mb-2">
        <div className="f-sans text-xs" style={{ color: C.inkSoft }}>
          ASSIGNMENTS
        </div>
        {can("teacher_assignment.create") && (
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              setForm({
                academicYearId: activeYear?.academicYearId || "",
                classId: "",
                subjectId: "",
              });
              setFormErrors({});
              setAssignOpen(true);
            }}
          >
            Assign
          </Button>
        )}
      </div>
      {assignments.length === 0 ? (
        <div
          className="f-sans text-xs py-4 text-center"
          style={{ color: C.inkSoft, border: `1px solid ${C.line}` }}
        >
          No assignments
        </div>
      ) : (
        <div style={{ border: `1px solid ${C.line}` }}>
          <div
            className="grid text-xs px-4 py-2 f-sans"
            style={{
              gridTemplateColumns: "1fr 1fr 1fr 100px 80px",
              background: C.paperDeep,
              color: C.inkSoft,
              borderBottom: `1px solid ${C.line}`,
            }}
          >
            <div>Class</div>
            <div>Subject</div>
            <div>Academic year</div>
            <div>Status</div>
            <div></div>
          </div>
          {assignments.map((a, i) => (
            <div
              key={a.teacherAssignmentId}
              className="grid px-4 py-2.5 text-sm items-center f-sans"
              style={{
                gridTemplateColumns: "1fr 1fr 1fr 100px 80px",
                borderBottom:
                  i < assignments.length - 1 ? `1px solid ${C.line}` : "none",
              }}
            >
              <span className="text-xs">{a.className}</span>
              <span className="text-xs">{a.subjectName}</span>
              <span className="text-xs">{a.academicYearLabel}</span>
              <StatusChip status={a.status} />
              {can("teacher_assignment.create") && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setSelAssign(a);
                    setStatusOpen(true);
                  }}
                >
                  {a.status === "active" ? "Deactivate" : "Activate"}
                </Button>
              )}
            </div>
          ))}
        </div>
      )}
      <Modal
        open={assignOpen}
        title="Create assignment"
        onClose={() => setAssignOpen(false)}
        width={440}
      >
        <FormSection title="Assignment tuple">
          <Select
            label="Academic year"
            value={form.academicYearId}
            onChange={(e) =>
              setForm((f) => ({
                ...f,
                academicYearId: e.target.value,
                classId: "",
              }))
            }
            options={yearOptions}
            error={formErrors.academicYearId}
          />
          <Select
            label="Class"
            value={form.classId}
            onChange={(e) =>
              setForm((f) => ({ ...f, classId: e.target.value }))
            }
            options={classOptions}
            error={formErrors.classId}
            hint={!form.academicYearId ? "Select academic year first" : ""}
          />
          <Select
            label="Subject"
            value={form.subjectId}
            onChange={(e) =>
              setForm((f) => ({ ...f, subjectId: e.target.value }))
            }
            options={subjectOptions}
            error={formErrors.subjectId}
          />
        </FormSection>
        <div
          className="flex justify-end gap-3 pt-4"
          style={{ borderTop: `1px solid ${C.line}` }}
        >
          <Button variant="secondary" onClick={() => setAssignOpen(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleAssign} disabled={saving}>
            {saving ? "Assigning…" : "Create assignment"}
          </Button>
        </div>
      </Modal>
      <Modal
        open={statusOpen}
        title="Change assignment status"
        onClose={() => setStatusOpen(false)}
        width={400}
      >
        {selAssign && (
          <>
            <div
              className="mb-5 p-3"
              style={{ background: C.paperDeep, border: `1px solid ${C.line}` }}
            >
              <div
                className="f-sans text-xs mb-0.5"
                style={{ color: C.inkSoft }}
              >
                {selAssign.academicYearLabel}
              </div>
              <div className="f-sans text-sm font-medium">
                {selAssign.className} · {selAssign.subjectName}
              </div>
              <div className="mt-1">
                <StatusChip status={selAssign.status} />
              </div>
            </div>
            <div
              className="f-sans text-sm mb-6"
              style={{ color: C.inkSoft, lineHeight: 1.6 }}
            >
              {selAssign.status === "active"
                ? "Deactivating this assignment will remove the teacher from this class-subject combination."
                : "Reactivating this assignment will restore the teacher's access to this class and subject."}
            </div>
            <div
              className="flex justify-end gap-3 pt-4"
              style={{ borderTop: `1px solid ${C.line}` }}
            >
              <Button variant="secondary" onClick={() => setStatusOpen(false)}>
                Cancel
              </Button>
              <Button
                variant={selAssign.status === "active" ? "danger" : "primary"}
                onClick={() =>
                  handleStatusChange(
                    selAssign.status === "active" ? "inactive" : "active",
                  )
                }
                disabled={saving}
              >
                {saving
                  ? "Saving…"
                  : selAssign.status === "active"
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
export function TeachersPage() {
  const dispatch = useDispatch();
  const can = usePermission();
  const teachers = useSelector(selectTeachersList);
  const fetchStatus = useSelector(selectTeachersStatus);
  const error = useSelector(selectTeachersError);
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [detailOpen, setDetailOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [saving, setSaving] = useState(false);
  const emptyForm = {
    institutionalId: "",
    name: "",
    dateOfBirth: "",
    specialization: "",
    joiningDate: "",
    qualification: "",
    phone: "",
    email: "",
    address: "",
  };
  const [form, setForm] = useState(emptyForm);
  const [formErrors, setFormErrors] = useState({});
  useEffect(() => {
    if (fetchStatus === "idle") dispatch(fetchTeachers());
    dispatch(fetchClasses());
    dispatch(fetchSubjects());
    dispatch(fetchAcademicYears());
  }, [dispatch, fetchStatus]);
  const filtered = teachers.filter(
    (t) => statusFilter === "all" || t.status === statusFilter,
  );
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  function validateForm() {
    const errors = {};
    if (!form.institutionalId.trim())
      errors.institutionalId = "Teacher ID is required";
    if (!form.name.trim()) errors.name = "Name is required";
    if (!form.joiningDate) errors.joiningDate = "Joining date is required";
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  }
  function openCreate() {
    setForm(emptyForm);
    setFormErrors({});
    dispatch(clearError());
    setCreateOpen(true);
  }
  async function handleCreate() {
    if (!validateForm()) return;
    setSaving(true);
    const result = await dispatch(
      createTeacher({
        institutionalId: form.institutionalId,
        name: form.name,
        dateOfBirth: form.dateOfBirth,
        specialization: form.specialization,
        joiningDate: form.joiningDate,
        qualification: form.qualification
          ? form.qualification
              .split(",")
              .map((q) => q.trim())
              .filter(Boolean)
          : [],
        contactInformation: {
          phone: form.phone,
          email: form.email,
          address: form.address,
        },
      }),
    );
    setSaving(false);
    if (createTeacher.fulfilled.match(result)) setCreateOpen(false);
  }
  function openEdit(teacher) {
    setSelected(teacher);
    setForm({
      institutionalId: teacher.institutionalId,
      name: teacher.name,
      dateOfBirth: teacher.dateOfBirth || "",
      specialization: teacher.specialization || "",
      joiningDate: teacher.joiningDate || "",
      qualification: (teacher.qualification || []).join(", "),
      phone: teacher.contactInformation?.phone || "",
      email: teacher.contactInformation?.email || "",
      address: teacher.contactInformation?.address || "",
    });
    setFormErrors({});
    dispatch(clearError());
    setEditOpen(true);
  }
  async function handleUpdate() {
    if (!validateForm()) return;
    setSaving(true);
    const result = await dispatch(
      updateTeacher({
        teacherId: selected.teacherId,
        name: form.name,
        dateOfBirth: form.dateOfBirth,
        specialization: form.specialization,
        joiningDate: form.joiningDate,
        qualification: form.qualification
          ? form.qualification
              .split(",")
              .map((q) => q.trim())
              .filter(Boolean)
          : [],
        contactInformation: {
          phone: form.phone,
          email: form.email,
          address: form.address,
        },
      }),
    );
    setSaving(false);
    if (updateTeacher.fulfilled.match(result)) setEditOpen(false);
  }
  function openStatus(teacher) {
    setSelected(teacher);
    dispatch(clearError());
    setStatusOpen(true);
  }
  async function handleStatusChange() {
    const newStatus = selected.status === "active" ? "inactive" : "active";
    setSaving(true);
    const result = await dispatch(
      changeTeacherStatus({ teacherId: selected.teacherId, status: newStatus }),
    );
    setSaving(false);
    if (changeTeacherStatus.fulfilled.match(result)) setStatusOpen(false);
  }
  const columns = [
    {
      key: "institutionalId",
      label: "Teacher ID",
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
          onClick={() => {
            setSelected(row);
            setDetailOpen(true);
          }}
        >
          {v}
        </button>
      ),
    },
    { key: "specialization", label: "Specialization", width: "1fr" },
    {
      key: "joiningDate",
      label: "Joined",
      width: "110px",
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
      width: "140px",
      render: (_, row) => (
        <div className="flex gap-2">
          {can("teacher.update") && (
            <Button size="sm" variant="ghost" onClick={() => openEdit(row)}>
              Edit
            </Button>
          )}
          {can("teacher.update") && (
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
        <PageHeader title="Teachers" subtitle="Loading teachers…" />
        <LoadingSkeleton columns="120px 1.4fr 1fr 110px 100px 140px" rows={4} />
      </div>
    );
  }
  if (fetchStatus === "failed") {
    return (
      <div>
        <PageHeader title="Teachers" />
        <ErrorState
          errorType={error}
          onRetry={() => dispatch(fetchTeachers())}
        />
      </div>
    );
  }
  return (
    <div>
      <PageHeader
        title="Teachers"
        subtitle="Profile and assignments are separate"
        action={
          can("teacher.create") && (
            <Button variant="primary" onClick={openCreate}>
              Add teacher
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
          title="No teachers found"
          description="Add a teacher to get started."
          action={can("teacher.create") ? "Add teacher" : undefined}
          onAction={can("teacher.create") ? openCreate : undefined}
        />
      ) : (
        <>
          <LedgerTable
            columns={columns}
            rows={paginated.map((t) => ({ ...t, id: t.teacherId }))}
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
        title={selected?.name || "Teacher detail"}
        onClose={() => setDetailOpen(false)}
        width={580}
      >
        {selected && (
          <>
            <FormSection title="Professional information">
              {[
                {
                  label: "Teacher ID",
                  value: selected.institutionalId,
                  mono: true,
                },
                { label: "Name", value: selected.name, mono: false },
                {
                  label: "Specialization",
                  value: selected.specialization,
                  mono: false,
                },
                {
                  label: "Joining date",
                  value: selected.joiningDate
                    ? new Date(selected.joiningDate).toLocaleDateString()
                    : "—",
                  mono: true,
                },
                {
                  label: "Qualifications",
                  value: (selected.qualification || []).join(", ") || "—",
                  mono: false,
                },
              ].map((row) => (
                <div
                  key={row.label}
                  className="grid"
                  style={{ gridTemplateColumns: "150px 1fr" }}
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
                style={{ gridTemplateColumns: "150px 1fr" }}
              >
                <span className="f-sans text-xs" style={{ color: C.inkSoft }}>
                  Status
                </span>
                <StatusChip status={selected.status} />
              </div>
            </FormSection>
            <FormSection title="Contact">
              {[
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
                  style={{ gridTemplateColumns: "150px 1fr" }}
                >
                  <span className="f-sans text-xs" style={{ color: C.inkSoft }}>
                    {row.label}
                  </span>
                  <span className={`text-sm ${row.mono ? "f-mono" : "f-sans"}`}>
                    {row.value || "—"}
                  </span>
                </div>
              ))}
            </FormSection>
            {can("teacher_assignment.read") && (
              <TeacherAssignments teacherId={selected.teacherId} />
            )}
          </>
        )}
      </Modal>
      <Modal
        open={createOpen}
        title="Add teacher"
        onClose={() => setCreateOpen(false)}
      >
        <FormSection title="Professional information">
          <Input
            label="Teacher ID"
            placeholder="e.g. TCH-012"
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
            label="Specialization"
            placeholder="e.g. Physics"
            value={form.specialization}
            onChange={(e) =>
              setForm((f) => ({ ...f, specialization: e.target.value }))
            }
          />
          <Input
            label="Qualifications"
            placeholder="MSc Physics, BEd (comma separated)"
            value={form.qualification}
            onChange={(e) =>
              setForm((f) => ({ ...f, qualification: e.target.value }))
            }
            hint="Separate multiple qualifications with commas"
          />
          <div
            className="grid gap-4"
            style={{ gridTemplateColumns: "1fr 1fr" }}
          >
            <Input
              label="Date of birth"
              type="date"
              value={form.dateOfBirth}
              onChange={(e) =>
                setForm((f) => ({ ...f, dateOfBirth: e.target.value }))
              }
            />
            <Input
              label="Joining date"
              type="date"
              value={form.joiningDate}
              onChange={(e) =>
                setForm((f) => ({ ...f, joiningDate: e.target.value }))
              }
              error={formErrors.joiningDate}
            />
          </div>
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
            placeholder="teacher@institution.edu"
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
          Class and subject assignments are managed separately after the teacher
          is created.
        </div>
        <div
          className="flex justify-end gap-3 pt-4"
          style={{ borderTop: `1px solid ${C.line}` }}
        >
          <Button variant="secondary" onClick={() => setCreateOpen(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleCreate} disabled={saving}>
            {saving ? "Adding…" : "Add teacher"}
          </Button>
        </div>
      </Modal>
      <Modal
        open={editOpen}
        title="Edit teacher"
        onClose={() => setEditOpen(false)}
      >
        <FormSection title="Professional information">
          <Input
            label="Full name"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            error={formErrors.name}
          />
          <Input
            label="Specialization"
            value={form.specialization}
            onChange={(e) =>
              setForm((f) => ({ ...f, specialization: e.target.value }))
            }
          />
          <Input
            label="Qualifications"
            value={form.qualification}
            onChange={(e) =>
              setForm((f) => ({ ...f, qualification: e.target.value }))
            }
            hint="Comma separated"
          />
          <div
            className="grid gap-4"
            style={{ gridTemplateColumns: "1fr 1fr" }}
          >
            <Input
              label="Date of birth"
              type="date"
              value={form.dateOfBirth}
              onChange={(e) =>
                setForm((f) => ({ ...f, dateOfBirth: e.target.value }))
              }
            />
            <Input
              label="Joining date"
              type="date"
              value={form.joiningDate}
              onChange={(e) =>
                setForm((f) => ({ ...f, joiningDate: e.target.value }))
              }
              error={formErrors.joiningDate}
            />
          </div>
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
            ? "Deactivate teacher"
            : "Activate teacher"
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
                ? `Deactivating "${selected.name}" will affect their class assignments. Continue?`
                : `Reactivating "${selected.name}" will restore their access. Continue?`}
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
