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
  selectTeacherAssignmentsStatus,
} from "../../store/slices/teachersSlice";
import {
  fetchClasses,
  selectClassesList,
  selectClassesStatus,
} from "../../store/slices/classesSlice";
import {
  fetchSubjects,
  selectSubjectsList,
  selectSubjectsStatus,
} from "../../store/slices/subjectsSlice";
import {
  fetchDepartments,
  selectDepartmentsList,
  selectDepartmentsStatus,
} from "../../store/slices/departmentsSlice";
import {
  fetchDepartmentSubjects,
  selectDepartmentSubjects,
  selectDepartmentSubjectsStatus,
} from "../../store/slices/departmentsubjectsslice";
import {
  fetchAcademicYears,
  selectAcademicYearsList,
  selectAcademicYearsStatus,
  selectActiveAcademicYear,
} from "../../store/slices/academicYearsSlice";
import { addToast } from "../../store/slices/toastSlice";
import { describeError } from "../../services/errorType";
import { fetchAll } from "../../services/lookups";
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
const QUALIFICATION_RE = /^[A-Za-z0-9 &.,'()\-/]+$/;
const PAGE_SIZE = 8;
const STATUS_FILTERS = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];
const EMPTY_PROFILE = {
  institutionalId: "",
  dateOfBirth: "",
  contactInformation: "",
  joiningDate: "",
  qualification: [],
  specialization: "",
};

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

function QualificationInput({ value, onChange, error }) {
  const [draft, setDraft] = useState("");
  const [draftError, setDraftError] = useState(null);

  function add() {
    const entry = draft.trim();
    if (!entry) return;
    if (!QUALIFICATION_RE.test(entry)) {
      setDraftError("Use letters, digits, spaces and & . , ' ( ) - / only");
      return;
    }
    if (value.includes(entry)) {
      setDraftError("Already added");
      return;
    }
    onChange([...value, entry]);
    setDraft("");
    setDraftError(null);
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-end gap-3">
        <div
          className="flex-1"
          onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), add())}
        >
          <Input
            label="Qualifications"
            placeholder="e.g. M.Sc. Physics"
            value={draft}
            onChange={(e) => {
              setDraft(e.target.value);
              setDraftError(null);
            }}
            error={draftError || error}
            hint="Add each qualification separately (press Enter or Add)"
          />
        </div>
        <Button variant="secondary" size="sm" onClick={add}>
          Add
        </Button>
      </div>
      {value.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {value.map((q) => (
            <span
              key={q}
              className="f-sans text-xs px-2 py-1 flex items-center gap-2"
              style={{ background: C.paperDeep, border: `1px solid ${C.line}` }}
            >
              {q}
              <button
                onClick={() => onChange(value.filter((x) => x !== q))}
                style={{
                  color: C.inkSoft,
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  lineHeight: 1,
                }}
                aria-label={`Remove ${q}`}
              >
                ×
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function TeacherAssignments({ teacherId, teacherActive }) {
  const dispatch = useDispatch();
  const can = usePermission();
  const canAssign = can("teacherassignment.create") && teacherActive;
  const blockedByInactive = can("teacherassignment.create") && !teacherActive;
  const classes = useSelector(selectClassesList);
  const subjects = useSelector(selectSubjectsList);
  const departments = useSelector(selectDepartmentsList);
  const years = useSelector(selectAcademicYearsList);
  const activeYear = useSelector(selectActiveAcademicYear);
  const assignments = useSelector(selectTeacherAssignments(teacherId));
  const loadStatus = useSelector(selectTeacherAssignmentsStatus(teacherId));

  const [assignOpen, setAssignOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const [selAssign, setSelAssign] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [form, setForm] = useState({
    academicYear: "",
    classId: "",
    subjectCode: "",
  });
  const [formErrors, setFormErrors] = useState({});
  const [pickedDept, setPickedDept] = useState("");

  useEffect(() => {
    dispatch(fetchTeacherAssignments(teacherId));
  }, [dispatch, teacherId]);

  const deptCodeByName = (name) =>
    departments.find((d) => d.name === name)?.departmentCode || null;
  const formClass = classes.find((c) => c.classId === form.classId);
  const formDeptCode = deptCodeByName(formClass?.departmentName) || "";
  const linkedSubjects = useSelector(selectDepartmentSubjects(formDeptCode));
  const linkedStatus = useSelector(
    selectDepartmentSubjectsStatus(formDeptCode),
  );
  useEffect(() => {
    if (assignOpen && formDeptCode)
      dispatch(fetchDepartmentSubjects(formDeptCode));
  }, [dispatch, assignOpen, formDeptCode]);
  const linkedCodes = new Set(
    linkedSubjects
      .filter((l) => l.status === "active")
      .map((l) => l.subjectCode),
  );
  const linksKnown = !!formDeptCode && linkedStatus === "succeeded";
  const chosenSubject = subjects.find(
    (s) => s.subjectCode === form.subjectCode,
  );
  const notLinked =
    !!chosenSubject &&
    linksKnown &&
    !linkedCodes.has(chosenSubject.subjectCode);
  const notLinkedMessage = notLinked
    ? `${chosenSubject.name} is not linked to ${formClass.departmentName} yet. Link it first: Departments → ${formClass.departmentName} → Link subject (owner only). Then come back and assign it.`
    : null;

  const yearOptions = years.map((y) => ({
    value: y.label,
    label: y.label + (y.status === "active" ? " (active)" : ""),
  }));
  const classOptions = classes
    .filter(
      (c) => c.status === "active" && c.academicYearLabel === form.academicYear,
    )
    .map((c) => ({
      value: c.classId,
      label: `${c.name} · ${c.departmentName}`,
    }));
  const subjectOptions = subjects
    .filter((s) => s.status === "active")
    .map((s) => ({
      value: s.subjectCode,
      label: `${s.subjectCode} · ${s.name}${linksKnown && !linkedCodes.has(s.subjectCode) ? " (not linked)" : ""}`,
    }));

  function validateForm() {
    const errors = {};
    if (!form.academicYear) errors.academicYear = "Academic year is required";
    if (!form.classId) errors.classId = "Class is required";
    if (!form.subjectCode) errors.subjectCode = "Subject is required";
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleAssign() {
    if (!validateForm()) return;
    if (notLinked) return;
    const cls = classes.find((c) => c.classId === form.classId);
    const departmentCode = deptCodeByName(cls?.departmentName);
    if (!cls || !departmentCode) {
      setError(
        "Could not work out the department for this class. Reload the page and try again.",
      );
      return;
    }
    setSaving(true);
    setError(null);
    const result = await dispatch(
      createAssignment({
        institutionalId: teacherId,
        departmentCode,
        academicYear: form.academicYear,
        className: cls.name,
        subjectCode: form.subjectCode,
      }),
    );
    setSaving(false);
    if (createAssignment.fulfilled.match(result)) {
      setAssignOpen(false);
      dispatch(addToast({ type: "success", message: "Assignment created." }));
    } else {
      const dup = assignments.find(
        (a) =>
          a.academicYear === form.academicYear &&
          a.className === cls.name &&
          a.subjectName ===
            subjects.find((s) => s.subjectCode === form.subjectCode)?.name,
      );
      setError(
        result.payload?.errorType === "Conflict" && dup
          ? `This teacher is already assigned to ${dup.className} for ${dup.subjectName} in ${dup.academicYear}${dup.status === "inactive" ? " (currently inactive: reactivate that assignment instead)" : ""}.`
          : describeError(result.payload, {
              ResourceUnavailable:
                "The class, subject or department was not found. Check that this subject is linked to the class's department.",
            }),
      );
    }
  }

  function resolveAssignment(a) {
    const subject = subjects.find((s) => s.name === a.subjectName);
    const candidateDepts = [
      ...new Set(
        classes
          .filter(
            (c) =>
              c.name === a.className && c.academicYearLabel === a.academicYear,
          )
          .map((c) => deptCodeByName(c.departmentName))
          .filter(Boolean),
      ),
    ];
    return { subjectCode: subject?.subjectCode || null, candidateDepts };
  }

  function openStatus(a) {
    setSelAssign(a);
    setPickedDept("");
    setError(null);
    setStatusOpen(true);
  }

  async function handleStatusChange(newStatus) {
    const { subjectCode, candidateDepts } = resolveAssignment(selAssign);
    const departmentCode =
      candidateDepts.length === 1 ? candidateDepts[0] : pickedDept;
    if (!subjectCode || candidateDepts.length === 0) {
      setError(
        "Could not match this assignment to a subject or department. Reload the page and try again.",
      );
      return;
    }
    if (!departmentCode) {
      setError("Pick the department this class belongs to.");
      return;
    }
    setSaving(true);
    setError(null);
    const result = await dispatch(
      changeAssignmentStatus({
        institutionalId: teacherId,
        departmentCode,
        academicYear: selAssign.academicYear,
        className: selAssign.className,
        subjectCode,
        status: newStatus,
      }),
    );
    setSaving(false);
    if (changeAssignmentStatus.fulfilled.match(result)) {
      setStatusOpen(false);
      dispatch(
        addToast({
          type: "success",
          message: `Assignment ${newStatus === "active" ? "activated" : "deactivated"}.`,
        }),
      );
    } else setError(describeError(result.payload));
  }

  const resolved = selAssign ? resolveAssignment(selAssign) : null;

  return (
    <div className="mt-5">
      <div className="flex items-center justify-between mb-2">
        <div className="f-sans text-xs" style={{ color: C.inkSoft }}>
          ASSIGNMENTS
        </div>
        {canAssign && (
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              setForm({
                academicYear: activeYear?.label || "",
                classId: "",
                subjectCode: "",
              });
              setFormErrors({});
              setError(null);
              setAssignOpen(true);
            }}
          >
            Assign
          </Button>
        )}
      </div>

      {blockedByInactive && (
        <div
          className="f-sans text-xs px-3 py-2.5 mb-3"
          style={{
            background: C.paperDeep,
            color: C.inkSoft,
            borderLeft: `3px solid ${C.amber}`,
          }}
        >
          This teacher is inactive. Activate them to give or change assignments.
        </div>
      )}

      {loadStatus === "idle" || loadStatus === "loading" ? (
        <div
          className="f-sans text-xs py-4 text-center"
          style={{ color: C.inkSoft, border: `1px solid ${C.line}` }}
        >
          Loading assignments…
        </div>
      ) : loadStatus === "failed" ? (
        <div
          className="f-sans text-xs py-4 text-center"
          style={{ color: C.oxblood, border: `1px solid ${C.line}` }}
        >
          Could not load assignments.{" "}
          <button
            onClick={() => dispatch(fetchTeacherAssignments(teacherId))}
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
      ) : assignments.length === 0 ? (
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
              gridTemplateColumns: "1fr 1fr 1fr 100px 90px",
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
                gridTemplateColumns: "1fr 1fr 1fr 100px 90px",
                borderBottom:
                  i < assignments.length - 1 ? `1px solid ${C.line}` : "none",
              }}
            >
              <span className="text-xs">{a.className}</span>
              <span className="text-xs">{a.subjectName}</span>
              <span className="f-mono text-xs">{a.academicYear}</span>
              <StatusChip status={a.status} />
              {canAssign && (
                <Button size="sm" variant="ghost" onClick={() => openStatus(a)}>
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
        width={460}
      >
        {error && <Banner>{error}</Banner>}
        <FormSection title="Assignment">
          <Select
            label="Academic year"
            value={form.academicYear}
            onChange={(e) =>
              setForm((f) => ({
                ...f,
                academicYear: e.target.value,
                classId: "",
              }))
            }
            options={yearOptions}
            error={formErrors.academicYear}
          />
          <Select
            label="Class"
            value={form.classId}
            onChange={(e) =>
              setForm((f) => ({ ...f, classId: e.target.value }))
            }
            options={classOptions}
            error={formErrors.classId}
            hint={
              !form.academicYear
                ? "Select an academic year first"
                : classOptions.length === 0
                  ? "No active class in that year."
                  : undefined
            }
          />
          <Select
            label="Subject"
            value={form.subjectCode}
            onChange={(e) =>
              setForm((f) => ({ ...f, subjectCode: e.target.value }))
            }
            options={subjectOptions}
            error={formErrors.subjectCode || notLinkedMessage}
            hint={
              !form.classId
                ? "Select a class first. Only subjects linked to its department can be assigned."
                : linkedStatus === "loading" || linkedStatus === "idle"
                  ? "Checking which subjects are linked to this department…"
                  : linkedStatus === "failed"
                    ? "Could not check the department's subjects. The server will check when you assign."
                    : undefined
            }
          />
        </FormSection>
        <div
          className="flex justify-end gap-3 pt-4"
          style={{ borderTop: `1px solid ${C.line}` }}
        >
          <Button variant="secondary" onClick={() => setAssignOpen(false)}>
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleAssign}
            disabled={saving || notLinked}
          >
            {saving ? "Assigning…" : "Create assignment"}
          </Button>
        </div>
      </Modal>

      <Modal
        open={statusOpen}
        title="Change assignment status"
        onClose={() => setStatusOpen(false)}
        width={420}
      >
        {selAssign && (
          <>
            {error && <Banner>{error}</Banner>}
            <div
              className="mb-5 p-3"
              style={{ background: C.paperDeep, border: `1px solid ${C.line}` }}
            >
              <div
                className="f-mono text-xs mb-0.5"
                style={{ color: C.inkSoft }}
              >
                {selAssign.academicYear}
              </div>
              <div className="f-sans text-sm font-medium">
                {selAssign.className} · {selAssign.subjectName}
              </div>
              <div className="mt-1">
                <StatusChip status={selAssign.status} />
              </div>
            </div>
            {resolved && resolved.candidateDepts.length > 1 && (
              <FormSection>
                <Select
                  label="Department"
                  value={pickedDept}
                  onChange={(e) => setPickedDept(e.target.value)}
                  options={resolved.candidateDepts.map((code) => ({
                    value: code,
                    label: `${code} · ${departments.find((d) => d.departmentCode === code)?.name || ""}`,
                  }))}
                  hint="More than one department has a class with this name in this year. Pick the right one."
                />
              </FormSection>
            )}
            <div
              className="f-sans text-sm mb-6"
              style={{ color: C.inkSoft, lineHeight: 1.6 }}
            >
              {selAssign.status === "active"
                ? "Deactivating this assignment removes the teacher from this class and subject."
                : "Reactivating this assignment restores the teacher's access to this class and subject."}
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
  const canWrite = can("teacher.create") || can("teacher.update");
  const canAssign = can("teacherassignment.create");
  const teachers = useSelector(selectTeachersList);
  const fetchStatus = useSelector(selectTeachersStatus);
  const error = useSelector(selectTeachersError);
  const classesStatus = useSelector(selectClassesStatus);
  const subjectsStatus = useSelector(selectSubjectsStatus);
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
  const [teacherUsers, setTeacherUsers] = useState(null);
  useListLoader(fetchTeachers, fetchStatus);

  useEffect(() => {
    if (!canAssign) return;
    if (classesStatus === "idle") dispatch(fetchClasses());
    if (subjectsStatus === "idle") dispatch(fetchSubjects());
    if (departmentsStatus === "idle") dispatch(fetchDepartments());
    if (yearsStatus === "idle") dispatch(fetchAcademicYears());
  }, [
    dispatch,
    canAssign,
    classesStatus,
    subjectsStatus,
    departmentsStatus,
    yearsStatus,
  ]);

  const q = search.trim().toLowerCase();
  const filtered = teachers.filter((t) => {
    if (statusFilter !== "all" && t.status !== statusFilter) return false;
    if (
      q &&
      !t.name.toLowerCase().includes(q) &&
      !t.institutionalId.toLowerCase().includes(q)
    )
      return false;
    return true;
  });
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const current = selected
    ? teachers.find((t) => t.institutionalId === selected.institutionalId) ||
      selected
    : null;
  const profiled = new Set(teachers.map((t) => t.institutionalId));
  const candidateOptions = (teacherUsers || [])
    .filter((u) => !profiled.has(u.institutionalId))
    .map((u) => ({
      value: u.institutionalId,
      label: `${u.name} · ${u.institutionalId}`,
    }));

  function loadTeacherUsers() {
    fetchAll("/users/allusers", { role: "teacher", status: "active" }, (r) => ({
      rows: r?.data || [],
      pagination: r?.pagination,
    }))
      .then(setTeacherUsers)
      .catch(() => setTeacherUsers([]));
  }

  function validateForm(checkId) {
    const errors = {};
    if (checkId && !form.institutionalId.trim())
      errors.institutionalId = "Select or enter the teacher's user ID";
    if (!form.dateOfBirth) errors.dateOfBirth = "Date of birth is required";
    else if (form.dateOfBirth >= todayISO())
      errors.dateOfBirth = "Date of birth must be in the past";
    if (!form.contactInformation.trim())
      errors.contactInformation = "A phone number is required";
    else if (!PHONE_RE.test(form.contactInformation.trim()))
      errors.contactInformation =
        "Enter 7–15 digits; spaces, dashes, brackets and a leading + are allowed";
    if (!form.joiningDate) errors.joiningDate = "Joining date is required";
    if (form.qualification.length === 0)
      errors.qualification = "Add at least one qualification";
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  }

  function openCreate() {
    setForm(EMPTY_PROFILE);
    setFormErrors({});
    setFormError(null);
    dispatch(clearError());
    if (teacherUsers === null) loadTeacherUsers();
    setCreateOpen(true);
  }

  async function handleCreate() {
    if (!validateForm(true)) return;
    setSaving(true);
    setFormError(null);
    const result = await dispatch(
      createTeacher({ ...form, institutionalId: form.institutionalId.trim() }),
    );
    setSaving(false);
    if (createTeacher.fulfilled.match(result)) {
      setCreateOpen(false);
      dispatch(
        addToast({ type: "success", message: "Teacher profile created." }),
      );
    } else {
      setFormError(
        describeError(result.payload, {
          Conflict: "This user already has a teacher profile.",
          ResourceUnavailable:
            "No active user with the role teacher has this ID.",
        }),
      );
    }
  }

  function openEdit(t) {
    setSelected(t);
    setForm({
      institutionalId: t.institutionalId,
      dateOfBirth: t.dateOfBirth,
      contactInformation: t.contactInformation,
      joiningDate: t.joiningDate,
      qualification: t.qualification,
      specialization: t.specialization,
    });
    setFormErrors({});
    setFormError(null);
    setEditOpen(true);
  }

  async function handleUpdate() {
    if (!validateForm(false)) return;
    setSaving(true);
    setFormError(null);
    const result = await dispatch(
      updateTeacher({ ...form, institutionalId: selected.institutionalId }),
    );
    setSaving(false);
    if (updateTeacher.fulfilled.match(result)) {
      setEditOpen(false);
      dispatch(addToast({ type: "success", message: "Teacher updated." }));
    } else setFormError(describeError(result.payload));
  }

  function openStatus(t) {
    setSelected(t);
    setFormError(null);
    setStatusOpen(true);
  }

  async function handleStatusChange() {
    const newStatus = current.status === "active" ? "inactive" : "active";
    setSaving(true);
    setFormError(null);
    const result = await dispatch(
      changeTeacherStatus({
        institutionalId: current.institutionalId,
        status: newStatus,
      }),
    );
    setSaving(false);
    if (changeTeacherStatus.fulfilled.match(result)) {
      setStatusOpen(false);
      dispatch(
        addToast({
          type: "success",
          message: `Teacher ${newStatus === "active" ? "activated" : "deactivated"}.`,
        }),
      );
    } else setFormError(describeError(result.payload));
  }

  const columns = [
    {
      key: "institutionalId",
      label: "Teacher ID",
      width: "150px",
      render: (v) => <span className="f-mono text-xs">{v}</span>,
    },
    {
      key: "name",
      label: "Name",
      width: "1.3fr",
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
      key: "qualification",
      label: "Qualifications",
      width: "1.3fr",
      render: (v) => (
        <span className="f-sans text-xs">{v.join(", ") || "—"}</span>
      ),
    },
    {
      key: "specialization",
      label: "Specialization",
      width: "1fr",
      render: (v) => <span className="f-sans text-xs">{v || "—"}</span>,
    },
    {
      key: "joiningDate",
      label: "Joined",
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
      width: "150px",
      render: (_, row) =>
        can("teacher.update") ? (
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
        <PageHeader title="Teachers" subtitle="Loading teachers…" />
        <LoadingSkeleton
          columns="150px 1.3fr 1.3fr 1fr 120px 100px 150px"
          rows={5}
        />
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

  const profileFields = (
    <>
      <FormSection title="Personal details">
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
      <FormSection title="Professional details">
        <Input
          label="Joining date"
          type="date"
          value={form.joiningDate}
          onChange={(e) =>
            setForm((f) => ({ ...f, joiningDate: e.target.value }))
          }
          error={formErrors.joiningDate}
        />
        <QualificationInput
          value={form.qualification}
          onChange={(qualification) =>
            setForm((f) => ({ ...f, qualification }))
          }
          error={formErrors.qualification}
        />
        <Input
          label="Specialization (optional)"
          placeholder="e.g. Quantum Physics"
          value={form.specialization}
          onChange={(e) =>
            setForm((f) => ({ ...f, specialization: e.target.value }))
          }
        />
      </FormSection>
    </>
  );

  return (
    <div>
      <PageHeader
        title="Teachers"
        subtitle="Teaching staff profiles and their class and subject assignments"
        action={
          can("teacher.create") && (
            <Button variant="primary" onClick={openCreate}>
              Add teacher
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
          title="No teachers found"
          description={
            q
              ? "No teacher matches this search."
              : "Create a user with the Teacher role first, then add their profile here."
          }
          action={can("teacher.create") && !q ? "Add teacher" : undefined}
          onAction={can("teacher.create") && !q ? openCreate : undefined}
        />
      ) : (
        <>
          <LedgerTable
            columns={columns}
            rows={paginated.map((t) => ({ ...t, id: t.institutionalId }))}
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
        title={current?.name || "Teacher"}
        onClose={() => setDetailOpen(false)}
        width={600}
      >
        {current && (
          <>
            <FormSection title="Profile">
              {[
                {
                  label: "Teacher ID",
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
                {
                  label: "Joining date",
                  value: formatDate(current.joiningDate),
                  mono: true,
                },
                {
                  label: "Qualifications",
                  value: current.qualification.join(", ") || "—",
                  mono: false,
                },
                {
                  label: "Specialization",
                  value: current.specialization || "—",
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
            <TeacherAssignments
              teacherId={current.institutionalId}
              teacherActive={current.status === "active"}
            />
          </>
        )}
      </Modal>

      <Modal
        open={createOpen}
        title="Add teacher"
        onClose={() => setCreateOpen(false)}
        width={520}
      >
        {formError && <Banner>{formError}</Banner>}
        <FormSection title="Teacher account">
          {teacherUsers && teacherUsers.length > 0 ? (
            <Select
              label="Teacher (user account)"
              value={form.institutionalId}
              onChange={(e) =>
                setForm((f) => ({ ...f, institutionalId: e.target.value }))
              }
              options={candidateOptions}
              error={formErrors.institutionalId}
              hint={
                candidateOptions.length === 0
                  ? "Every active teacher user already has a profile. Create a new teacher user on the Users page first."
                  : "Active users with the Teacher role who do not have a profile yet"
              }
            />
          ) : (
            <Input
              label="Teacher's user ID"
              placeholder="Institutional ID of the user"
              value={form.institutionalId}
              onChange={(e) =>
                setForm((f) => ({ ...f, institutionalId: e.target.value }))
              }
              error={formErrors.institutionalId}
              hint={
                teacherUsers === null
                  ? "Loading teacher accounts…"
                  : "Your role cannot list users. Enter the ID of the user account (role Teacher) shown on the Users page."
              }
            />
          )}
        </FormSection>
        {profileFields}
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
        width={520}
      >
        {formError && <Banner>{formError}</Banner>}
        <FormSection title="Teacher account">
          <Input
            label="Teacher ID"
            value={form.institutionalId}
            disabled
            hint="The account cannot be changed."
          />
        </FormSection>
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
            ? "Deactivate teacher"
            : "Activate teacher"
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
                ? `Deactivating ${current.name} means they can no longer be given new assignments. Their user account is not affected; deactivate it on the Users page to block sign-in. Continue?`
                : `Reactivating ${current.name} restores their teacher profile. Continue?`}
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
