import { useEffect, useState, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchClassStudents,
  fetchAttendance,
  markAttendance,
  clearError,
  selectClassStudents,
  selectAttendanceRecords,
  selectAttendanceStatus,
  selectMarkingStatus,
  selectAttendanceError,
} from "../../store/slices/attendanceSlice";
import {
  fetchClasses,
  selectClassesList,
} from "../../store/slices/classesSlice";
import {
  fetchSubjects,
  selectSubjectsList,
} from "../../store/slices/subjectsSlice";
import {
  selectAcademicYearsList,
  selectActiveAcademicYear,
  fetchAcademicYears,
} from "../../store/slices/academicYearsSlice";
import { selectRole, selectUser } from "../../store/slices/authSlice";
import {
  selectTeachersList,
  fetchTeachers,
  selectTeacherAssignments,
  fetchTeacherAssignments,
} from "../../store/slices/teachersSlice";
import { usePermission } from "../../hooks/usePermission";
import { C } from "../../src/components/ui/token";
import { PageHeader } from "../../src/components/ui/PageHeader";
import { Button } from "../../src/components/ui/Button";
import { StatusChip } from "../../src/components/ui/StatusChip";
import { FilterChips } from "../../src/components/ui/FilterChips";
import { Select } from "../../src/components/ui/Select";
import { MetricTile } from "../../src/components/ui/MetricTile";
import { LoadingSkeleton } from "../../src/components/ui/LoadingSkeleton";
import { ErrorState } from "../../src/components/ui/ErrorState";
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
function StampButton({ code, label, active, onClick, disabled }) {
  const color = STATUS_COLORS[code] || C.inkSoft;
  return (
    <button
      onClick={onClick}
      disabled={disabled}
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
  const role = useSelector(selectRole);
  const user = useSelector(selectUser);
  const allClasses = useSelector(selectClassesList);
  const allSubjects = useSelector(selectSubjectsList);
  const years = useSelector(selectAcademicYearsList);
  const activeYear = useSelector(selectActiveAcademicYear);
  const teachers = useSelector(selectTeachersList);
  const fetchStatus = useSelector(selectAttendanceStatus);
  const markingStatus = useSelector(selectMarkingStatus);
  const error = useSelector(selectAttendanceError);
  const [selectedClassId, setSelectedClassId] = useState("");
  const [selectedSubjectId, setSelectedSubjectId] = useState("");
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0],
  );
  const [sessionLoaded, setSessionLoaded] = useState(false);
  useEffect(() => {
    dispatch(fetchClasses());
    dispatch(fetchSubjects());
    dispatch(fetchAcademicYears());
    dispatch(fetchTeachers());
  }, [dispatch]);
  const teacherProfile = useMemo(() => {
    if (role !== "teacher") return null;
    return (
      teachers.find((t) => t.userId === user?.userId) || teachers[0] || null
    );
  }, [teachers, role, user]);
  const teacherAssignments = useSelector(
    selectTeacherAssignments(teacherProfile?.teacherId || ""),
  );
  useEffect(() => {
    if (teacherProfile?.teacherId) {
      dispatch(fetchTeacherAssignments(teacherProfile.teacherId));
    }
  }, [dispatch, teacherProfile]);
  const availableClasses = useMemo(() => {
    if (role === "teacher" && teacherAssignments.length > 0) {
      const assignedClassIds = new Set(
        teacherAssignments
          .filter(
            (a) =>
              a.status === "active" &&
              a.academicYearId === activeYear?.academicYearId,
          )
          .map((a) => a.classId),
      );
      return allClasses.filter(
        (c) => assignedClassIds.has(c.classId) && c.status === "active",
      );
    }
    return allClasses.filter((c) => c.status === "active");
  }, [allClasses, role, teacherAssignments, activeYear]);
  const availableSubjects = useMemo(() => {
    if (!selectedClassId) return [];
    if (role === "teacher" && teacherAssignments.length > 0) {
      const assignedSubjectIds = new Set(
        teacherAssignments
          .filter((a) => a.classId === selectedClassId && a.status === "active")
          .map((a) => a.subjectId),
      );
      return allSubjects.filter(
        (s) => assignedSubjectIds.has(s.subjectId) && s.status === "active",
      );
    }
    return allSubjects.filter((s) => s.status === "active");
  }, [allSubjects, selectedClassId, role, teacherAssignments]);
  const selectedSubject = useMemo(
    () => allSubjects.find((s) => s.subjectId === selectedSubjectId) || null,
    [allSubjects, selectedSubjectId],
  );
  const students = useSelector(selectClassStudents(selectedClassId));
  const records = useSelector(
    selectAttendanceRecords(selectedClassId, selectedSubjectId, selectedDate),
  );
  const statusMap = useMemo(() => {
    const map = {};
    records.forEach((r) => {
      map[r.studentId] = r.status;
    });
    return map;
  }, [records]);
  async function loadSession() {
    if (!selectedClassId || !selectedSubjectId || !selectedDate) return;
    dispatch(fetchClassStudents({ classId: selectedClassId }));
    dispatch(
      fetchAttendance({
        classId: selectedClassId,
        subjectId: selectedSubjectId,
        subjectCode: selectedSubject?.subjectCode || "",
        academicYearId: activeYear?.academicYearId || "",
        date: selectedDate,
      }),
    );
    setSessionLoaded(true);
  }
  async function handleMark(studentId, status) {
    if (!can("attendance.mark") && !can("attendance.update")) return;
    dispatch(
      markAttendance({
        studentId,
        classId: selectedClassId,
        subjectId: selectedSubjectId,
        subjectCode: selectedSubject?.subjectCode || "",
        academicYearId: activeYear?.academicYearId || "",
        date: selectedDate,
        status,
      }),
    );
  }
  async function markAllPresent() {
    for (const student of students) {
      await dispatch(
        markAttendance({
          studentId: student.studentId,
          classId: selectedClassId,
          subjectId: selectedSubjectId,
          subjectCode: selectedSubject?.subjectCode || "",
          academicYearId: activeYear?.academicYearId || "",
          date: selectedDate,
          status: "present",
        }),
      );
    }
  }
  const counts = useMemo(() => {
    const c = { present: 0, absent: 0, late: 0, excused: 0, unmarked: 0 };
    students.forEach((s) => {
      const st = statusMap[s.studentId];
      if (st) c[st]++;
      else c.unmarked++;
    });
    return c;
  }, [students, statusMap]);

  const classOptions = availableClasses.map((c) => ({
    value: c.classId,
    label: c.name,
  }));
  const subjectOptions = availableSubjects.map((s) => ({
    value: s.subjectId,
    label: s.subjectCode ? `${s.name} (${s.subjectCode})` : s.name,
  }));
  return (
    <div>
      <PageHeader
        title="Attendance"
        subtitle="Select a class, subject and date to begin"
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
          style={{ gridTemplateColumns: "1fr 1fr 180px auto" }}
        >
          <Select
            label="Class"
            value={selectedClassId}
            onChange={(e) => {
              setSelectedClassId(e.target.value);
              setSelectedSubjectId("");
              setSessionLoaded(false);
            }}
            options={classOptions}
          />
          <Select
            label="Subject"
            value={selectedSubjectId}
            onChange={(e) => {
              setSelectedSubjectId(e.target.value);
              setSessionLoaded(false);
            }}
            options={subjectOptions}
            hint={!selectedClassId ? "Select a class first" : ""}
          />
          <div className="flex flex-col gap-1">
            <label className="f-sans text-xs" style={{ color: C.inkSoft }}>
              Date
            </label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => {
                setSelectedDate(e.target.value);
                setSessionLoaded(false);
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
              onClick={loadSession}
              disabled={!selectedClassId || !selectedSubjectId || !selectedDate}
            >
              Load register
            </Button>
          </div>
        </div>
        {activeYear && (
          <div className="f-mono text-xs" style={{ color: C.inkSoft }}>
            Academic year:{" "}
            <span style={{ color: C.brass }}>{activeYear.label}</span>
          </div>
        )}
      </div>
      {sessionLoaded && (
        <>
          {students.length > 0 && (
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
                label="Unmarked"
                value={counts.unmarked}
                tone={counts.unmarked > 0 ? C.amber : C.green}
                mono={false}
              />
            </div>
          )}
          <div className="flex items-center justify-between mb-2">
            <h2 className="f-serif text-xl">Attendance register</h2>
            {can("attendance.mark") && students.length > 0 && (
              <Button variant="secondary" onClick={markAllPresent}>
                Mark all present
              </Button>
            )}
          </div>
          {fetchStatus === "loading" ? (
            <LoadingSkeleton columns="120px 1.6fr 1.4fr" rows={4} />
          ) : fetchStatus === "failed" ? (
            <ErrorState errorType={error} onRetry={loadSession} />
          ) : students.length === 0 ? (
            <div
              className="f-sans text-sm py-10 text-center"
              style={{ border: `1px solid ${C.line}`, color: C.inkSoft }}
            >
              No students enrolled in this class
            </div>
          ) : (
            <div style={{ border: `1px solid ${C.line}` }}>
              <div
                className="grid px-4 py-2 f-sans text-xs"
                style={{
                  gridTemplateColumns: "120px 1.6fr 1.4fr",
                  background: C.paperDeep,
                  color: C.inkSoft,
                  borderBottom: `1px solid ${C.line}`,
                }}
              >
                <div>Student ID</div>
                <div>Name</div>
                <div>Mark attendance</div>
              </div>
              {students.map((student, i) => {
                const currentStatus = statusMap[student.studentId];
                const isMarking = markingStatus === "loading";
                return (
                  <div
                    key={student.studentId}
                    className="grid px-4 py-3 items-center"
                    style={{
                      gridTemplateColumns: "120px 1.6fr 1.4fr",
                      borderBottom:
                        i < students.length - 1
                          ? `1px solid ${C.line}`
                          : "none",
                      background:
                        currentStatus === "absent" ? "#FDF8F8" : "transparent",
                    }}
                  >
                    <span
                      className="f-mono text-xs"
                      style={{ color: C.inkSoft }}
                    >
                      {student.institutionalId}
                    </span>
                    <div>
                      <div className="f-sans text-sm font-medium">
                        {student.name}
                      </div>
                      {currentStatus && <StatusChip status={currentStatus} />}
                    </div>
                    <div className="flex gap-2 flex-wrap">
                      {STATUS_OPTIONS.map((opt) => (
                        <StampButton
                          key={opt.value}
                          code={opt.value}
                          label={opt.label}
                          active={currentStatus === opt.value}
                          disabled={
                            isMarking ||
                            (!can("attendance.mark") &&
                              !can("attendance.update"))
                          }
                          onClick={() =>
                            handleMark(student.studentId, opt.value)
                          }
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
      {!sessionLoaded && (
        <div
          className="f-sans text-sm py-16 text-center"
          style={{
            border: `1px solid ${C.line}`,
            color: C.inkSoft,
            background: "#F6F5F0",
          }}
        >
          Select a class, subject and date above, then click "Load register"
        </div>
      )}
    </div>
  );
}
