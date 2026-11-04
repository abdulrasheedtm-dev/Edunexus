import { useCallback, useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { api } from "../../services/api";
import { usePermission } from "../../hooks/usePermission";
import { addToast } from "../../store/slices/toastSlice";
import { toRejection, describeError } from "../../services/errorType";
import { loadAssessments, fetchAll } from "../../services/lookups";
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
import { formatDate, localDay, titleCase } from "../../services/format";
import { C } from "../../src/components/ui/token";
import { PageHeader } from "../../src/components/ui/PageHeader";
import { Button } from "../../src/components/ui/Button";
import { LedgerTable } from "../../src/components/ui/LedgerTable";
import { Pagination } from "../../src/components/ui/Pagination";
import { Modal } from "../../src/components/ui/Modal";
import { Input } from "../../src/components/ui/Input";
import { Select } from "../../src/components/ui/Select";
import { LoadingSkeleton } from "../../src/components/ui/LoadingSkeleton";
import { ErrorState } from "../../src/components/ui/ErrorState";
import { EmptyState } from "../../src/components/ui/EmptyState";
import {
  DepartmentField,
  StudentSelect,
  PickerNote,
  isValidDepartmentCode,
} from "../fees/StudentFeePicker";

const PAGE_SIZE = 20;
const EMPTY_FORM = {
  mode: "",
  assessmentKey: "",
  institutionalId: "",
  departmentCode: "",
  marksObtained: "",
};

const assessmentKeyOf = (a) =>
  `${a.academicYear}|${a.className}|${a.subjectCode}|${a.title}|${a.assessmentDate}`;

export function MarksPage() {
  const dispatch = useDispatch();
  const can = usePermission();
  const canCreate = can("marks.create");
  const canUpdate = can("marks.update");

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

  const [open, setOpen] = useState(false);
  const [assessments, setAssessments] = useState([]);
  const [assessError, setAssessError] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [formKey, setFormKey] = useState(0);

  const load = useCallback(async (p) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get("/mark", { page: p, limit: PAGE_SIZE });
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

  const completed = useMemo(
    () => assessments.filter((a) => a.status === "completed"),
    [assessments],
  );
  const assessment = completed.find(
    (a) => assessmentKeyOf(a) === form.assessmentKey,
  );

  const classes = useSelector(selectClassesList);
  const classesStatus = useSelector(selectClassesStatus);
  const departments = useSelector(selectDepartmentsList);
  const departmentsStatus = useSelector(selectDepartmentsStatus);
  const [editRow, setEditRow] = useState(null);
  const [editPrep, setEditPrep] = useState({
    loading: false,
    error: null,
    assessments: [],
    students: [],
  });
  const [editForm, setEditForm] = useState({
    assessmentKey: "",
    institutionalId: "",
    departmentCode: "",
    marksObtained: "",
  });
  const [editErrors, setEditErrors] = useState({});
  const [editError, setEditError] = useState(null);
  const [editBusy, setEditBusy] = useState(false);

  useEffect(() => {
    if (!canUpdate) return;
    if (classesStatus === "idle") dispatch(fetchClasses());
    if (departmentsStatus === "idle" && can("department.read"))
      dispatch(fetchDepartments());
  }, [dispatch, canUpdate, classesStatus, departmentsStatus]);
  const sameInstant = (a, b) =>
    a === b || new Date(a).getTime() === new Date(b).getTime();
  const editAssessment =
    editPrep.assessments.find(
      (a) => assessmentKeyOf(a) === editForm.assessmentKey,
    ) || null;
  const editStudent =
    editPrep.students.find(
      (s) => s.institutionalId === editForm.institutionalId,
    ) || null;

  useEffect(() => {
    if (!editRow || !editAssessment || editForm.departmentCode) return;
    const names = [
      ...new Set(
        classes
          .filter(
            (c) =>
              c.name === editAssessment.className &&
              c.academicYearLabel === editAssessment.academicYear,
          )
          .map((c) => c.departmentName),
      ),
    ];
    if (names.length !== 1) return;
    const code = departments.find((d) => d.name === names[0])?.departmentCode;
    if (code)
      setEditForm((f) =>
        f.departmentCode ? f : { ...f, departmentCode: code },
      );
  }, [editRow, editAssessment, editForm.departmentCode, classes, departments]);

  async function openEdit(row) {
    setEditRow(row);
    setEditErrors({});
    setEditError(null);
    setEditForm({
      assessmentKey: "",
      institutionalId: "",
      departmentCode: "",
      marksObtained: String(row.marksObtained),
    });
    setEditPrep({ loading: true, error: null, assessments: [], students: [] });
    try {
      const [allAssessments, allStudents] = await Promise.all([
        loadAssessments(),
        fetchAll("/student", {}, (r) => ({
          rows: r?.data || [],
          pagination: r?.pagination,
        })),
      ]);
      const aMatches = allAssessments.filter(
        (a) =>
          a.title === row.assessmentTitle &&
          sameInstant(a.assessmentDate, row.assessmentDate),
      );
      const sMatches = allStudents.filter((s) => s.name === row.name);
      setEditPrep({
        loading: false,
        error: null,
        assessments: aMatches,
        students: sMatches,
      });
      setEditForm((f) => ({
        ...f,
        assessmentKey:
          aMatches.length === 1 ? assessmentKeyOf(aMatches[0]) : "",
        institutionalId:
          sMatches.length === 1 ? sMatches[0].institutionalId : "",
      }));
    } catch (err) {
      setEditPrep({
        loading: false,
        error: describeError(toRejection(err)),
        assessments: [],
        students: [],
      });
    }
  }

  async function handleEditSave() {
    const errors = {};
    if (!editAssessment) errors.assessmentKey = "Select the assessment";
    if (!editForm.institutionalId)
      errors.institutionalId = "Select the student";
    if (!isValidDepartmentCode(editForm.departmentCode))
      errors.departmentCode = "Select the department";
    const v = Number(editForm.marksObtained);
    const max = Number(editRow.maximumMark);
    if (editForm.marksObtained === "" || !Number.isFinite(v) || v < 0)
      errors.marksObtained = "Enter a valid mark";
    else if (v > max) errors.marksObtained = `Cannot exceed ${max}`;
    setEditErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setEditBusy(true);
    setEditError(null);
    try {
      await api.patchText("/mark", {
        departmentCode: editForm.departmentCode,
        academicYear: editAssessment.academicYear,
        className: editAssessment.className,
        institutionalId: editForm.institutionalId,
        subjectCode: editAssessment.subjectCode,
        title: editAssessment.title,
        assessmentDate: editAssessment.assessmentDate,
        marksObtained: v,
      });
      setEditRow(null);
      dispatch(addToast({ type: "success", message: "Mark updated." }));
      load(page);
    } catch (err) {
      setEditError(
        describeError(toRejection(err), {
          Forbidden:
            "You can only change marks for the classes and subjects you are assigned to.",
          ResourceUnavailable:
            "This mark could not be found. Check the assessment, student and department, then try again.",
        }),
      );
    } finally {
      setEditBusy(false);
    }
  }

  function openForm() {
    setForm({ ...EMPTY_FORM, mode: canCreate ? "create" : "update" });
    setFormErrors({});
    setFormError(null);
    setAssessError(null);
    setFormKey((k) => k + 1);
    setOpen(true);
    loadAssessments()
      .then(setAssessments)
      .catch((err) => setAssessError(describeError(toRejection(err))));
  }

  function validate() {
    const e = {};
    if (!assessment) e.assessmentKey = "Select a completed assessment";
    if (!form.institutionalId) e.institutionalId = "Select a student";
    if (!isValidDepartmentCode(form.departmentCode))
      e.departmentCode = "Select the department";
    const v = Number(form.marksObtained);
    if (form.marksObtained === "" || !Number.isFinite(v) || v < 0)
      e.marksObtained = "Enter a valid mark";
    else if (assessment && v > Number(assessment.maximumMark))
      e.marksObtained = `Cannot exceed ${assessment.maximumMark}`;
    setFormErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSave() {
    if (!validate()) return;
    setBusy(true);
    setFormError(null);
    const body = {
      departmentCode: form.departmentCode,
      academicYear: assessment.academicYear,
      className: assessment.className,
      institutionalId: form.institutionalId,
      subjectCode: assessment.subjectCode,
      title: assessment.title,
      assessmentDate: assessment.assessmentDate,
      marksObtained: Number(form.marksObtained),
    };
    try {
      if (form.mode === "update") await api.patchText("/mark", body);
      else await api.postText("/mark", body);
      setOpen(false);
      dispatch(
        addToast({
          type: "success",
          message:
            form.mode === "update" ? "Mark corrected." : "Mark recorded.",
        }),
      );
      if (page === 1) load(1);
      else setPage(1);
    } catch (err) {
      setFormError(
        describeError(toRejection(err), {
          Conflict:
            form.mode === "create"
              ? 'A mark already exists for this student and assessment. Use "Correct a mark" instead.'
              : undefined,
          Forbidden:
            "You can only record marks for classes and subjects you are assigned to.",
        }),
      );
    } finally {
      setBusy(false);
    }
  }

  const columns = [
    { key: "name", label: "Student", width: "1.3fr" },
    { key: "assessmentTitle", label: "Assessment", width: "1.3fr" },
    {
      key: "assessmentType",
      label: "Type",
      width: "110px",
      render: (v) => <span className="f-sans text-xs">{titleCase(v)}</span>,
    },
    {
      key: "marksObtained",
      label: "Marks",
      width: "110px",
      render: (v, row) => (
        <span className="f-mono text-xs">
          {v} / {row.maximumMark}
        </span>
      ),
    },
    {
      key: "assessmentDate",
      label: "Date",
      width: "120px",
      render: (v) => <span className="f-mono text-xs">{formatDate(v)}</span>,
    },
    {
      key: "recordedBy",
      label: "Recorded by",
      width: "1fr",
      render: (v) => <span className="f-sans text-xs">{v || "—"}</span>,
    },
    {
      key: "_actions",
      label: "",
      width: "80px",
      render: (_, row) =>
        canUpdate ? (
          <Button size="sm" variant="ghost" onClick={() => openEdit(row)}>
            Edit
          </Button>
        ) : null,
    },
  ];

  if (loading && rows.length === 0 && !error) {
    return (
      <div>
        <PageHeader title="Marks" subtitle="Loading…" />
        <LoadingSkeleton
          columns="1.3fr 1.3fr 110px 110px 120px 1fr 80px"
          rows={5}
        />
      </div>
    );
  }
  if (error) {
    return (
      <div>
        <PageHeader title="Marks" />
        <ErrorState errorType={error} onRetry={() => load(page)} />
      </div>
    );
  }

  const totalPages = Math.max(1, pagination.totalPages || 1);
  const canWrite = canCreate || canUpdate;

  return (
    <div>
      <PageHeader
        title="Marks"
        subtitle="Marks recorded for completed assessments"
        action={
          canWrite && (
            <Button variant="primary" onClick={openForm}>
              Enter marks
            </Button>
          )
        }
      />

      {rows.length === 0 ? (
        <EmptyState
          title="No marks recorded yet"
          description="Marks can be entered once an assessment is marked completed."
          action={canWrite ? "Enter marks" : undefined}
          onAction={canWrite ? openForm : undefined}
        />
      ) : (
        <>
          <LedgerTable
            columns={columns}
            rows={rows.map((r, i) => ({
              ...r,
              id: `${r.name}-${r.assessmentTitle}-${i}`,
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
        open={open}
        title={form.mode === "update" ? "Correct a mark" : "Record a mark"}
        onClose={() => setOpen(false)}
        width={520}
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
        <div className="flex flex-col gap-5">
          {canCreate && canUpdate && (
            <Select
              label="Action"
              value={form.mode}
              onChange={(e) =>
                setForm((f) => ({ ...f, mode: e.target.value || "create" }))
              }
              options={[
                { value: "create", label: "Record a new mark" },
                { value: "update", label: "Correct a mark already recorded" },
              ]}
            />
          )}
          <Select
            label="Assessment (completed only)"
            value={form.assessmentKey}
            onChange={(e) =>
              setForm((f) => ({ ...f, assessmentKey: e.target.value }))
            }
            options={completed.map((a) => ({
              value: assessmentKeyOf(a),
              label: `${a.title} · ${a.className} · ${a.subjectCode} · ${formatDate(localDay(a.assessmentDate))}`,
            }))}
            error={formErrors.assessmentKey || assessError}
            hint={
              !assessError && assessments.length > 0 && completed.length === 0
                ? "No assessment is marked completed yet."
                : undefined
            }
          />
          <StudentSelect
            key={`student-${formKey}`}
            value={form.institutionalId}
            onChange={(id) => setForm((f) => ({ ...f, institutionalId: id }))}
            error={formErrors.institutionalId}
          />
          <DepartmentField
            key={`dept-${formKey}`}
            value={form.departmentCode}
            onChange={(code) =>
              setForm((f) => ({ ...f, departmentCode: code }))
            }
            error={formErrors.departmentCode}
          />
          <Input
            label={
              assessment
                ? `Marks obtained (maximum ${assessment.maximumMark})`
                : "Marks obtained"
            }
            type="number"
            placeholder="0"
            value={form.marksObtained}
            onChange={(e) =>
              setForm((f) => ({ ...f, marksObtained: e.target.value }))
            }
            error={formErrors.marksObtained}
          />
          <PickerNote>
            The student must be enrolled in the assessment's class, and you must
            be assigned to that class and subject.
          </PickerNote>
        </div>
        <div
          className="flex justify-end gap-3 pt-4 mt-5"
          style={{ borderTop: `1px solid ${C.line}` }}
        >
          <Button variant="secondary" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSave} disabled={busy}>
            {busy
              ? "Saving…"
              : form.mode === "update"
                ? "Save correction"
                : "Save mark"}
          </Button>
        </div>
      </Modal>
      <Modal
        open={!!editRow}
        title="Edit mark"
        onClose={() => setEditRow(null)}
        width={500}
      >
        {editRow && (
          <>
            <div
              className="mb-4 p-3"
              style={{ background: C.paperDeep, border: `1px solid ${C.line}` }}
            >
              <div className="f-sans text-sm font-medium">{editRow.name}</div>
              <div
                className="f-sans text-xs mt-0.5"
                style={{ color: C.inkSoft }}
              >
                {editRow.assessmentTitle} ·{" "}
                {formatDate(localDay(editRow.assessmentDate))}
              </div>
              <div className="f-mono text-xs mt-1">
                Current mark: {editRow.marksObtained} / {editRow.maximumMark}
              </div>
            </div>

            {editPrep.loading && (
              <div
                className="f-sans text-xs py-4 text-center"
                style={{ color: C.inkSoft }}
              >
                Preparing…
              </div>
            )}
            {editPrep.error && (
              <div
                className="f-sans text-xs px-3 py-2.5 mb-4"
                style={{
                  background: "#F5EAEA",
                  color: C.oxblood,
                  borderLeft: `3px solid ${C.oxblood}`,
                }}
              >
                {editPrep.error}
              </div>
            )}
            {editError && (
              <div
                className="f-sans text-xs px-3 py-2.5 mb-4"
                style={{
                  background: "#F5EAEA",
                  color: C.oxblood,
                  borderLeft: `3px solid ${C.oxblood}`,
                }}
              >
                {editError}
              </div>
            )}

            {editStudent && editStudent.status !== "active" && (
              <div
                className="f-sans text-xs px-3 py-2.5 mb-4"
                style={{
                  background: "#FDF8EE",
                  color: C.amber,
                  borderLeft: `3px solid ${C.amber}`,
                }}
              >
                This student is inactive. If saving fails, activate the student
                on the Students page first.
              </div>
            )}

            {!editPrep.loading && !editPrep.error && (
              <div className="flex flex-col gap-5">
                {editPrep.assessments.length === 0 && (
                  <div
                    className="f-sans text-xs px-3 py-2.5"
                    style={{
                      background: "#F5EAEA",
                      color: C.oxblood,
                      borderLeft: `3px solid ${C.oxblood}`,
                    }}
                  >
                    This assessment could not be found, so the mark cannot be
                    updated from here.
                  </div>
                )}
                {editPrep.assessments.length > 1 && (
                  <Select
                    label="Which assessment?"
                    value={editForm.assessmentKey}
                    onChange={(e) =>
                      setEditForm((f) => ({
                        ...f,
                        assessmentKey: e.target.value,
                        departmentCode: "",
                      }))
                    }
                    options={editPrep.assessments.map((a) => ({
                      value: assessmentKeyOf(a),
                      label: `${a.className} · ${a.subjectCode} · ${a.academicYear}`,
                    }))}
                    error={editErrors.assessmentKey}
                    hint="More than one assessment has this title and date. Pick the right class and subject."
                  />
                )}
                {editPrep.students.length === 0 && (
                  <div
                    className="f-sans text-xs px-3 py-2.5"
                    style={{
                      background: "#F5EAEA",
                      color: C.oxblood,
                      borderLeft: `3px solid ${C.oxblood}`,
                    }}
                  >
                    No student with this name was found.
                  </div>
                )}
                {editPrep.students.length > 1 && (
                  <Select
                    label="Which student?"
                    value={editForm.institutionalId}
                    onChange={(e) =>
                      setEditForm((f) => ({
                        ...f,
                        institutionalId: e.target.value,
                      }))
                    }
                    options={editPrep.students.map((s) => ({
                      value: s.institutionalId,
                      label: `${s.name} (${s.institutionalId})${s.status !== "active" ? " · inactive" : ""}`,
                    }))}
                    error={editErrors.institutionalId}
                    hint="More than one student has this name. Pick the right one by ID."
                  />
                )}
                {editAssessment && (
                  <DepartmentField
                    key={`edit-dept-${editRow.name}-${editForm.assessmentKey}`}
                    value={editForm.departmentCode}
                    onChange={(code) =>
                      setEditForm((f) => ({ ...f, departmentCode: code }))
                    }
                    error={editErrors.departmentCode}
                  />
                )}
                <Input
                  label={`New marks (maximum ${editRow.maximumMark})`}
                  type="number"
                  value={editForm.marksObtained}
                  onChange={(e) =>
                    setEditForm((f) => ({
                      ...f,
                      marksObtained: e.target.value,
                    }))
                  }
                  error={editErrors.marksObtained}
                />
              </div>
            )}

            <div
              className="flex justify-end gap-3 pt-4 mt-5"
              style={{ borderTop: `1px solid ${C.line}` }}
            >
              <Button variant="secondary" onClick={() => setEditRow(null)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                onClick={handleEditSave}
                disabled={editBusy || editPrep.loading || !!editPrep.error}
              >
                {editBusy ? "Saving…" : "Save mark"}
              </Button>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}
