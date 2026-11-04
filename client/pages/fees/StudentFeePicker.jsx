import { useEffect, useMemo, useRef, useState } from "react";
import { C } from "../../src/components/ui/token";
import { Input } from "../../src/components/ui/Input";
import { Select } from "../../src/components/ui/Select";
import {
  loadActiveStudents,
  loadEnrollments,
  loadDepartments,
  loadFeeStructures,
} from "../../services/lookups";
import { formatINR, formatDate, titleCase, toDay } from "../../services/format";

const DEPT_CODE_RE = /^[A-Z0-9]{2,6}$/;

export function DepartmentField({ value, onChange, error }) {
  const [options, setOptions] = useState(null);
  const [manual, setManual] = useState(false);

  useEffect(() => {
    let alive = true;
    loadDepartments()
      .then((list) => {
        if (!alive) return;
        setOptions(
          list.map((d) => ({
            value: d.departmentCode,
            label: `${d.departmentCode} · ${d.name}`,
          })),
        );
      })
      .catch(() => {
        if (!alive) return;
        setManual(true);
        setOptions([]);
      });
    return () => {
      alive = false;
    };
  }, []);

  if (manual) {
    return (
      <Input
        label="Department code"
        placeholder="e.g. CS"
        value={value}
        onChange={(e) => onChange(e.target.value.toUpperCase())}
        error={error}
        hint="Your role cannot list departments. Ask an administrator for the code (2–6 letters or digits)."
      />
    );
  }
  return (
    <Select
      label="Department"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      options={options || []}
      disabled={options === null}
      error={error}
    />
  );
}

export function isValidDepartmentCode(code) {
  return DEPT_CODE_RE.test(code || "");
}
export function StudentSelect({ value, onChange, error, label = "Student" }) {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    let alive = true;
    loadActiveStudents()
      .then((list) => alive && setStudents(list))
      .catch(() => alive && setLoadError("Could not load students."))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, []);

  const options = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students
      .filter(
        (s) =>
          !q ||
          s.name?.toLowerCase().includes(q) ||
          s.institutionalId?.toLowerCase().includes(q),
      )
      .slice(0, 200)
      .map((s) => ({
        value: s.institutionalId,
        label: `${s.name} (${s.institutionalId})`,
      }));
  }, [students, search]);

  return (
    <div className="flex flex-col gap-3">
      <Input
        label="Find student"
        placeholder="Type a name or ID"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        disabled={loading}
      />
      <Select
        label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        options={options}
        disabled={loading}
        error={error || loadError}
        hint={
          loading
            ? "Loading students…"
            : options.length === 200
              ? "Showing the first 200 matches. Narrow the search."
              : "Only active students are listed"
        }
      />
    </div>
  );
}

export function StudentFeePicker({ onChange, errors = {} }) {
  const [studentId, setStudentId] = useState("");
  const [enrollments, setEnrollments] = useState([]);
  const [enrollKey, setEnrollKey] = useState("");
  const [enrollLoading, setEnrollLoading] = useState(false);
  const [enrollError, setEnrollError] = useState(null);
  const [deptCode, setDeptCode] = useState("");
  const [fees, setFees] = useState([]);
  const [feeKey, setFeeKey] = useState("");
  const [feeError, setFeeError] = useState(null);

  const cb = useRef(onChange);
  cb.current = onChange;

  useEffect(() => {
    let alive = true;
    loadFeeStructures({ status: "active" })
      .then((list) => alive && setFees(list))
      .catch(() => alive && setFeeError("Could not load fee structures."));
    return () => {
      alive = false;
    };
  }, []);

  function handleStudent(id) {
    setStudentId(id);
    setEnrollKey("");
    setFeeKey("");
    setEnrollments([]);
    setEnrollError(null);
    if (!id) return;
    setEnrollLoading(true);
    loadEnrollments(id)
      .then((list) => {
        const active = list.filter((e) => e.status === "active");
        setEnrollments(active);
        if (active.length === 1)
          setEnrollKey(`${active[0].academicYear}|${active[0].className}`);
        if (active.length === 0)
          setEnrollError("This student has no active enrollment.");
      })
      .catch(() => setEnrollError("Could not load this student's enrollments."))
      .finally(() => setEnrollLoading(false));
  }

  const enrollment = enrollments.find(
    (e) => `${e.academicYear}|${e.className}` === enrollKey,
  );

  const matchingFees = useMemo(
    () =>
      enrollment
        ? fees.filter(
            (f) =>
              f.name === enrollment.className &&
              f.label === enrollment.academicYear,
          )
        : [],
    [fees, enrollment],
  );

  const fee = matchingFees.find(
    (f) => `${f.feeType}|${toDay(f.dueDate)}` === feeKey,
  );

  useEffect(() => {
    if (matchingFees.length === 1) {
      setFeeKey(`${matchingFees[0].feeType}|${toDay(matchingFees[0].dueDate)}`);
    }
  }, [matchingFees]);

  useEffect(() => {
    cb.current({
      institutionalId: studentId,
      departmentCode: deptCode,
      academicYear: enrollment?.academicYear || "",
      className: enrollment?.className || "",
      feeType: fee?.feeType || "",
      dueDate: fee ? toDay(fee.dueDate) : "",
      amount: fee?.amount ?? null,
    });
  }, [studentId, deptCode, enrollment, fee]);

  return (
    <div className="flex flex-col gap-5">
      <StudentSelect
        value={studentId}
        onChange={handleStudent}
        error={errors.institutionalId}
      />

      <Select
        label="Class and academic year"
        value={enrollKey}
        onChange={(e) => {
          setEnrollKey(e.target.value);
          setFeeKey("");
        }}
        options={enrollments.map((e) => ({
          value: `${e.academicYear}|${e.className}`,
          label: `${e.className} · ${e.academicYear}`,
        }))}
        disabled={!studentId || enrollLoading}
        error={errors.enrollment || enrollError}
        hint={enrollLoading ? "Loading enrollments…" : undefined}
      />

      <DepartmentField
        value={deptCode}
        onChange={setDeptCode}
        error={errors.departmentCode}
      />

      <Select
        label="Fee"
        value={feeKey}
        onChange={(e) => setFeeKey(e.target.value)}
        options={matchingFees.map((f) => ({
          value: `${f.feeType}|${toDay(f.dueDate)}`,
          label: `${titleCase(f.feeType)} · ${formatINR(f.amount)} · due ${formatDate(f.dueDate)}`,
        }))}
        disabled={!enrollment}
        error={errors.fee || feeError}
        hint={
          enrollment && matchingFees.length === 0 && !feeError
            ? "No active fee structure exists for this class and year."
            : undefined
        }
      />
    </div>
  );
}

export function PickerNote({ children }) {
  return (
    <div
      className="f-sans text-xs px-3 py-2"
      style={{ background: C.paperDeep, color: C.inkSoft, lineHeight: 1.6 }}
    >
      {children}
    </div>
  );
}
