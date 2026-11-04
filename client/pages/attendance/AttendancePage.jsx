import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { api } from "../../services/api";
import { selectRole, selectUser } from "../../store/slices/authSlice";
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
} from "../../store/slices/departmentsubjectsslice";
import {
  fetchAcademicYears,
  selectAcademicYearsList,
  selectAcademicYearsStatus,
  selectActiveAcademicYear,
} from "../../store/slices/academicYearsSlice";
import {
  fetchTeacherAssignments,
  selectTeacherAssignments,
  selectTeacherAssignmentsStatus,
} from "../../store/slices/teachersSlice";
import { addToast } from "../../store/slices/toastSlice";
import { toRejection, describeError } from "../../services/errorType";
import { fetchAll } from "../../services/lookups";
import { todayISO } from "../../services/format";
import { usePermission } from "../../hooks/usePermission";
import { C } from "../../src/components/ui/token";
import { PageHeader } from "../../src/components/ui/PageHeader";
import { Button } from "../../src/components/ui/Button";
import { StatusChip } from "../../src/components/ui/StatusChip";
import { Select } from "../../src/components/ui/Select";
import { MetricTile } from "../../src/components/ui/MetricTile";
import { LoadingSkeleton } from "../../src/components/ui/LoadingSkeleton";
import { ErrorState } from "../../src/components/ui/ErrorState";

const NOT_MARKED = "not marked";
const STATUS_OPTIONS = [
  { value: "present", label: "Present" },
  { value: "absent", label: "Absent" },
  { value: "late", label: "Late" },
  { value: "excused", label: "Excused" },
];
const STATUS_COLORS = {
  present: C.green,
  absent: C.oxblood,
  late: C.amber,
  excused: C.inkSoft,
};

function StampButton({ code, label, active, onClick, disabled, title }) {
  const color = STATUS_COLORS[code] || C.inkSoft;
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={title}
      className="f-sans text-xs px-2.5 py-1.5 capitalize"
      style={{
        border: `1.5px solid ${active ? color : C.line}`,
        color: active ? color : C.inkSoft,
        background: active ? `${color}14` : "transparent",
        transform: active ? "rotate(-2deg)" : "none",
        fontWeight: active ? 600 : 400,
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.5 : 1,
        transition: "all 120ms ease",
      }}
    >
      {label}
    </button>
  );
}

export function AttendancePage() {
  const dispatch = useDispatch();
  const can = usePermission();
  const canMark = can("attendance.mark");
  const canCorrect = can("attendance.update");
  const role = useSelector(selectRole);
  const user = useSelector(selectUser);
  const isTeacher = role === "teacher";

  const classes = useSelector(selectClassesList);
  const subjects = useSelector(selectSubjectsList);
  const departments = useSelector(selectDepartmentsList);
  const years = useSelector(selectAcademicYearsList);
  const activeYear = useSelector(selectActiveAcademicYear);
  const classesStatus = useSelector(selectClassesStatus);
  const subjectsStatus = useSelector(selectSubjectsStatus);
  const departmentsStatus = useSelector(selectDepartmentsStatus);
  const yearsStatus = useSelector(selectAcademicYearsStatus);
  const assignments = useSelector(
    selectTeacherAssignments(isTeacher ? user?.institutionalId || "" : ""),
  );
  const assignmentsStatus = useSelector(
    selectTeacherAssignmentsStatus(
      isTeacher ? user?.institutionalId || "" : "",
    ),
  );

  const [year, setYear] = useState("");
  const [classId, setClassId] = useState("");
  const [subjectCode, setSubjectCode] = useState("");
  const [date, setDate] = useState(todayISO());
  const [roster, setRoster] = useState([]);
  const [inactiveIds, setInactiveIds] = useState(() => new Set());
  const visibleRoster = useMemo(
    () => roster.filter((r) => !inactiveIds.has(r.studentId)),
    [roster, inactiveIds],
  );
  const hiddenCount = roster.length - visibleRoster.length;
  const [loaded, setLoaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [session, setSession] = useState(null);

  useEffect(() => {
    if (classesStatus === "idle") dispatch(fetchClasses());
    if (subjectsStatus === "idle") dispatch(fetchSubjects());
    if (yearsStatus === "idle") dispatch(fetchAcademicYears());
    if (!isTeacher && departmentsStatus === "idle")
      dispatch(fetchDepartments());
  }, [
    dispatch,
    isTeacher,
    classesStatus,
    subjectsStatus,
    yearsStatus,
    departmentsStatus,
  ]);

  useEffect(() => {
    if (isTeacher && user?.institutionalId)
      dispatch(fetchTeacherAssignments(user.institutionalId));
  }, [dispatch, isTeacher, user?.institutionalId]);

  useEffect(() => {
    if (!year && activeYear) setYear(activeYear.label);
  }, [year, activeYear]);

  const activeAssignments = useMemo(
    () => assignments.filter((a) => a.status === "active"),
    [assignments],
  );

  const classOptions = useMemo(() => {
    const inYear = classes.filter(
      (c) => c.status === "active" && c.academicYearLabel === year,
    );
    if (isTeacher) {
      const assigned = new Set(
        activeAssignments
          .filter((a) => a.academicYear === year)
          .map((a) => a.className),
      );
      return inYear.filter((c) => assigned.has(c.name));
    }
    return inYear;
  }, [classes, year, isTeacher, activeAssignments]);

  const selectedClass = classes.find((c) => c.classId === classId) || null;
  const deptCode =
    departments.find((d) => d.name === selectedClass?.departmentName)
      ?.departmentCode || "";
  const linkedSubjects = useSelector(selectDepartmentSubjects(deptCode));

  useEffect(() => {
    if (!isTeacher && deptCode) dispatch(fetchDepartmentSubjects(deptCode));
  }, [dispatch, isTeacher, deptCode]);

  const subjectOptions = useMemo(() => {
    if (!selectedClass) return [];
    if (isTeacher) {
      const names = new Set(
        activeAssignments
          .filter(
            (a) =>
              a.academicYear === year && a.className === selectedClass.name,
          )
          .map((a) => a.subjectName),
      );
      return subjects.filter((s) => s.status === "active" && names.has(s.name));
    }
    const codes = new Set(
      linkedSubjects
        .filter((l) => l.status === "active")
        .map((l) => l.subjectCode),
    );
    return subjects.filter(
      (s) => s.status === "active" && codes.has(s.subjectCode),
    );
  }, [
    selectedClass,
    isTeacher,
    activeAssignments,
    year,
    subjects,
    linkedSubjects,
  ]);

  const sameNameCount = selectedClass
    ? classes.filter(
        (c) =>
          c.status === "active" &&
          c.academicYearLabel === year &&
          c.name === selectedClass.name,
      ).length
    : 0;

  const query = (s) => ({
    academicYear: s.year,
    className: s.className,
    subjectCode: s.subjectCode,
  });

  async function fetchRoster(s) {
    const res = await api.get("/attendance", {
      ...query(s),
      attendanceDate: s.date,
    });
    return (res?.response || []).map((r) => ({
      studentId: r.studentId,
      name: r.name,
      currentStatus: r.currentStatus,
    }));
  }

  async function loadRegister() {
    if (!selectedClass || !subjectCode || !date || !year) return;
    const s = { year, className: selectedClass.name, subjectCode, date };
    setLoading(true);
    setLoadError(null);
    try {
      const [rows, students] = await Promise.all([
        fetchRoster(s),
        fetchAll("/student", {}, (r) => ({
          rows: r?.data || [],
          pagination: r?.pagination,
        })).catch(() => []),
      ]);
      setInactiveIds(
        new Set(
          students
            .filter((st) => st.status !== "active")
            .map((st) => st.institutionalId),
        ),
      );
      setRoster(rows);
      setSession(s);
      setLoaded(true);
    } catch (err) {
      setLoadError(err.errorType || "default");
      setLoaded(false);
    } finally {
      setLoading(false);
    }
  }

  async function writeMark(student, status) {
    const q = { ...query(session) };
    if (student.currentStatus === NOT_MARKED) {
      await api.postText(
        "/attendance",
        { attendanceDate: session.date, status },
        { ...q, studentId: student.studentId },
      );
    } else {
      await api.patchText(
        "/attendance/status",
        { attendanceDate: session.date, status },
        { ...q, studentId: student.studentId },
      );
    }
  }

  function canWrite(student) {
    return student.currentStatus === NOT_MARKED ? canMark : canCorrect;
  }

  async function handleMark(student, status) {
    if (busy || !canWrite(student) || student.currentStatus === status) return;
    setBusy(true);
    try {
      await writeMark(student, status);
      setRoster(await fetchRoster(session));
    } catch (err) {
      dispatch(
        addToast({
          type: "error",
          message: describeError(toRejection(err), failureCopy),
        }),
      );
    } finally {
      setBusy(false);
    }
  }

  async function markAllPresent() {
    const pending = visibleRoster.filter((r) => r.currentStatus === NOT_MARKED);
    if (pending.length === 0 || busy || !canMark) return;
    setBusy(true);
    let done = 0;
    try {
      for (const student of pending) {
        await writeMark(student, "present");
        done += 1;
      }
      dispatch(
        addToast({
          type: "success",
          message: `${done} student${done === 1 ? "" : "s"} marked present.`,
        }),
      );
    } catch (err) {
      dispatch(
        addToast({
          type: "error",
          message: `${describeError(toRejection(err), failureCopy)}${done ? ` (${done} saved before the error.)` : ""}`,
        }),
      );
    } finally {
      try {
        setRoster(await fetchRoster(session));
      } catch {
        /* the next load will show the real state */
      }
      setBusy(false);
    }
  }

  const failureCopy = {
    Forbidden:
      "You can only take attendance for the classes and subjects you are assigned to.",
    ResourceUnavailable:
      "The class, subject or student was not found. Reload the register and try again.",
  };

  const counts = useMemo(() => {
    const c = { present: 0, absent: 0, late: 0, excused: 0, unmarked: 0 };
    visibleRoster.forEach((r) => {
      if (r.currentStatus === NOT_MARKED) c.unmarked += 1;
      else if (c[r.currentStatus] !== undefined) c[r.currentStatus] += 1;
    });
    return c;
  }, [visibleRoster]);

  const yearOptions = years.map((y) => ({
    value: y.label,
    label: y.label + (y.status === "active" ? " (active)" : ""),
  }));
  const loadingLookups =
    classesStatus !== "succeeded" ||
    subjectsStatus !== "succeeded" ||
    yearsStatus !== "succeeded";

  if (loadingLookups && classesStatus !== "failed") {
    return (
      <div>
        <PageHeader title="Attendance" subtitle="Loading…" />
        <LoadingSkeleton columns="120px 1.6fr 1.4fr" rows={4} />
      </div>
    );
  }

  const teacherHasNone =
    isTeacher &&
    assignmentsStatus === "succeeded" &&
    activeAssignments.filter((a) => a.academicYear === year).length === 0;

  return (
    <div>
      <PageHeader
        title="Attendance"
        subtitle="Choose the class, subject and date, then load the register"
      />

      <div
        className="p-4 mb-6"
        style={{ background: "#F6F5F0", border: `1px solid ${C.line}` }}
      >
        <div className="f-sans text-xs mb-3" style={{ color: C.inkSoft }}>
          SESSION
        </div>
        <div
          className="grid gap-4 mb-4"
          style={{ gridTemplateColumns: "160px 1fr 1fr 170px auto" }}
        >
          <Select
            label="Academic year"
            value={year}
            onChange={(e) => {
              setYear(e.target.value);
              setClassId("");
              setSubjectCode("");
              setLoaded(false);
            }}
            options={yearOptions}
          />
          <Select
            label="Class"
            value={classId}
            onChange={(e) => {
              setClassId(e.target.value);
              setSubjectCode("");
              setLoaded(false);
            }}
            options={classOptions.map((c) => ({
              value: c.classId,
              label: `${c.name} · ${c.departmentName}`,
            }))}
            hint={
              teacherHasNone
                ? "You have no active assignments in this year. Ask an administrator to assign you."
                : classOptions.length === 0 && year
                  ? "No classes available for you in this year."
                  : undefined
            }
          />
          <Select
            label="Subject"
            value={subjectCode}
            onChange={(e) => {
              setSubjectCode(e.target.value);
              setLoaded(false);
            }}
            options={subjectOptions.map((s) => ({
              value: s.subjectCode,
              label: `${s.name} (${s.subjectCode})`,
            }))}
            hint={
              !classId
                ? "Select a class first"
                : subjectOptions.length === 0
                  ? isTeacher
                    ? "You are not assigned to any subject in this class."
                    : "No subject is linked to this class's department."
                  : undefined
            }
          />
          <div className="flex flex-col gap-1">
            <label className="f-sans text-xs" style={{ color: C.inkSoft }}>
              Date
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                setLoaded(false);
              }}
              className="f-sans"
              style={{
                background: "transparent",
                border: "none",
                borderBottom: `1px solid ${C.line}`,
                padding: "8px 2px",
                fontSize: 14,
                outline: "none",
                color: C.ink,
              }}
            />
          </div>
          <div className="flex items-end">
            <Button
              variant="primary"
              onClick={loadRegister}
              disabled={!classId || !subjectCode || !date || !year || loading}
            >
              {loading ? "Loading…" : "Load register"}
            </Button>
          </div>
        </div>
        {sameNameCount > 1 && (
          <div className="f-sans text-xs" style={{ color: C.amber }}>
            More than one department has a class named "{selectedClass.name}" in{" "}
            {year}. Attendance cannot tell them apart, so this register may
            combine them.
          </div>
        )}
      </div>

      {loadError && <ErrorState errorType={loadError} onRetry={loadRegister} />}

      {loaded && !loadError && (
        <>
          {visibleRoster.length > 0 && (
            <div className="grid grid-cols-5 gap-3 mb-5">
              <MetricTile
                label="Present"
                value={counts.present}
                tone={C.green}
                mono={false}
              />
              <MetricTile
                label="Absent"
                value={counts.absent}
                tone={C.oxblood}
                mono={false}
              />
              <MetricTile
                label="Late"
                value={counts.late}
                tone={C.amber}
                mono={false}
              />
              <MetricTile
                label="Excused"
                value={counts.excused}
                tone={C.inkSoft}
                mono={false}
              />
              <MetricTile
                label="Not marked"
                value={counts.unmarked}
                tone={counts.unmarked > 0 ? C.amber : C.green}
                mono={false}
              />
            </div>
          )}

          <div className="flex items-center justify-between mb-2">
            <h2 className="f-serif text-xl">Attendance register</h2>
            {canMark && counts.unmarked > 0 && (
              <Button
                variant="secondary"
                onClick={markAllPresent}
                disabled={busy}
              >
                {busy
                  ? "Saving…"
                  : `Mark ${counts.unmarked} unmarked as present`}
              </Button>
            )}
          </div>

          {hiddenCount > 0 && visibleRoster.length > 0 && (
            <div className="f-sans text-xs mb-3" style={{ color: C.inkSoft }}>
              {hiddenCount} inactive student{hiddenCount === 1 ? "" : "s"} in
              this class {hiddenCount === 1 ? "is" : "are"} not shown. Activate{" "}
              {hiddenCount === 1 ? "them" : "them"} on the Students page to take
              their attendance.
            </div>
          )}

          {!canMark && counts.unmarked > 0 && (
            <div className="f-sans text-xs mb-3" style={{ color: C.inkSoft }}>
              Your role can correct marks that exist, but only a teacher can
              mark a student for the first time.
            </div>
          )}

          {visibleRoster.length === 0 ? (
            <div
              className="f-sans text-sm py-10 text-center"
              style={{ border: `1px solid ${C.line}`, color: C.inkSoft }}
            >
              {roster.length > 0
                ? "Every enrolled student in this class is inactive. Activate a student on the Students page to take their attendance."
                : "No students are enrolled in this class for this year."}
            </div>
          ) : (
            <div style={{ border: `1px solid ${C.line}` }}>
              <div
                className="grid px-4 py-2 f-sans text-xs"
                style={{
                  gridTemplateColumns: "140px 1.6fr 1.4fr",
                  background: C.paperDeep,
                  color: C.inkSoft,
                  borderBottom: `1px solid ${C.line}`,
                }}
              >
                <div>Student ID</div>
                <div>Name</div>
                <div>Mark attendance</div>
              </div>
              {visibleRoster.map((student, i) => {
                const status =
                  student.currentStatus === NOT_MARKED
                    ? null
                    : student.currentStatus;
                const writable = canWrite(student);
                return (
                  <div
                    key={student.studentId}
                    className="grid px-4 py-3 items-center"
                    style={{
                      gridTemplateColumns: "140px 1.6fr 1.4fr",
                      borderBottom:
                        i < visibleRoster.length - 1
                          ? `1px solid ${C.line}`
                          : "none",
                      background:
                        status === "absent" ? "#FDF8F8" : "transparent",
                    }}
                  >
                    <span
                      className="f-mono text-xs"
                      style={{ color: C.inkSoft }}
                    >
                      {student.studentId}
                    </span>
                    <div>
                      <div className="f-sans text-sm font-medium">
                        {student.name}
                      </div>
                      {status ? (
                        <StatusChip status={status} />
                      ) : (
                        <span
                          className="f-sans text-xs"
                          style={{ color: C.amber }}
                        >
                          Not marked
                        </span>
                      )}
                    </div>
                    <div className="flex gap-2 flex-wrap">
                      {STATUS_OPTIONS.map((opt) => (
                        <StampButton
                          key={opt.value}
                          code={opt.value}
                          label={opt.label}
                          active={status === opt.value}
                          disabled={busy || !writable}
                          title={
                            !writable
                              ? "Only a teacher can mark a student for the first time"
                              : undefined
                          }
                          onClick={() => handleMark(student, opt.value)}
                        />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
