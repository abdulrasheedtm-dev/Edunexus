import { api } from "./api";

export async function fetchAll(path, query, pick, maxPages = 10) {
  const out = [];
  let page = 1;
  let totalPages = 1;
  do {
    const res = await api.get(path, { ...query, page, limit: 100 });
    const { rows, pagination } = pick(res);
    out.push(...rows);
    totalPages = pagination?.totalPages || 1;
    page += 1;
  } while (page <= totalPages && page <= maxPages);
  return out;
}

export const loadActiveStudents = () =>
  fetchAll("/student", { status: "active" }, (r) => ({
    rows: r?.data || [],
    pagination: r?.pagination,
  }));

export async function loadEnrollments(institutionalId) {
  const res = await api.get("/studentenrollment", { institutionalId });
  return (res?.data || []).map((e) => ({
    className: e.className,
    academicYear: e.academicYear ?? e.acadmicYear,
    status: e.status,
  }));
}

export const loadDepartments = () =>
  fetchAll("/department", { status: "active" }, (r) => ({
    rows: r?.data || [],
    pagination: r?.pagination,
  }));

export async function loadAcademicYears() {
  const res = await api.get("/academicYear");
  return Array.isArray(res) ? res : res?.data || [];
}

export const loadClasses = (academicYear) =>
  fetchAll("/class", academicYear ? { academicYear } : {}, (r) => ({
    rows: r?.response?.data || [],
    pagination: r?.response?.pagination,
  }));

export const loadFeeStructures = (query = {}) =>
  fetchAll("/feestructure", query, (r) => ({
    rows: r?.data || [],
    pagination: r?.pagination,
  }));
export const loadAssessments = () =>
  fetchAll("/assessment", {}, (r) => ({
    rows: r?.data?.data || [],
    pagination: r?.data?.pagination,
  }));
