import { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { useDispatch } from "react-redux";
import { api } from "../../services/api";
import {
  selectUser,
  selectRole,
  selectInstitution,
} from "../../store/slices/authSlice";
import {
  fetchTeacherAssignments,
  selectTeacherAssignments,
} from "../../store/slices/teachersSlice";
import {
  formatINR,
  formatDate,
  localDay,
  titleCase,
} from "../../services/format";
import { C } from "../../src/components/ui/token";
import { MetricTile } from "../../src/components/ui/MetricTile";
import { PageHeader } from "../../src/components/ui/PageHeader";
import { StatusChip } from "../../src/components/ui/StatusChip";
import { RoleBadge } from "../../src/components/ui/RoleBadge";

const ACTION_LABELS = {
  INSTITUTION_INITIALIZED: "Institution set up",
  PASSWORD_CHANGED: "Password changed",
  USER_CREATED: "User created",
  USER_STATUS_UPDATED: "User status changed",
  ACADEMIC_YEAR_CREATED: "Academic year created",
  ACADEMIC_YEAR_STATUS_CHANGED: "Academic year status changed",
  NOTICE_CREATED: "Notice posted",
  NOTICE_STATUS_CHANGE: "Notice status changed",
  PAYMENT_CREATED: "Payment recorded",
  PAYMENT_REVERSED: "Payment reversed",
};
const AUDIENCE_TONE = {
  all: C.brass,
  teachers: C.ink,
  students: C.inkSoft,
  parents: C.inkSoft,
};
const MAX_SUM_ROWS = 1000;

async function totalOf(path, query, getPagination) {
  const res = await api.get(path, { ...query, page: 1, limit: 1 });
  const p = getPagination(res);
  return typeof p?.total === "number" ? p.total : null;
}
const pag = (r) => r?.pagination;
const classPag = (r) => r?.response?.pagination;

async function allRows(path, getRows, getPagination) {
  const first = await api.get(path, { page: 1, limit: 100 });
  const p = getPagination(first);
  if (!p || typeof p.total !== "number" || p.total > MAX_SUM_ROWS) return null;
  const rows = [...getRows(first)];
  for (let page = 2; page <= (p.totalPages || 1); page += 1) {
    rows.push(...getRows(await api.get(path, { page, limit: 100 })));
  }
  return rows;
}

function useLoaders(loaders, deps) {
  const [state, setState] = useState({});
  useEffect(() => {
    let alive = true;
    setState({});
    Object.entries(loaders).forEach(([key, fn]) => {
      fn()
        .then((value) => alive && setState((s) => ({ ...s, [key]: { value } })))
        .catch(
          () =>
            alive &&
            setState((s) => ({
              ...s,
              [key]: { value: undefined, failed: true },
            })),
        );
    });
    return () => {
      alive = false;
    };
  }, deps);
  return state;
}

function show(entry, format = (v) => v) {
  if (!entry) return "…";
  if (entry.failed || entry.value === null || entry.value === undefined)
    return "—";
  return format(entry.value);
}

function Section({ title, children }) {
  return (
    <div>
      <div className="f-sans text-xs mb-3" style={{ color: C.inkSoft }}>
        {title}
      </div>
      {children}
    </div>
  );
}

function Empty({ children }) {
  return (
    <div
      className="f-sans text-xs py-6 text-center"
      style={{ border: `1px solid ${C.line}`, color: C.inkSoft }}
    >
      {children}
    </div>
  );
}

function NoticeBoard() {
  const [state, setState] = useState({
    loading: true,
    notices: [],
    failed: false,
  });

  useEffect(() => {
    let alive = true;
    const load = () =>
      api
        .get("/notice", { page: 1 })
        .then((res) => {
          const rows = (res?.data || [])
            .filter((n) => n.status === "active")
            .slice(0, 4);
          if (alive) setState({ loading: false, notices: rows, failed: false });
        })
        .catch(
          () =>
            alive && setState({ loading: false, notices: [], failed: true }),
        );
    load();
    window.addEventListener("edunexus:notice", load);
    return () => {
      alive = false;
      window.removeEventListener("edunexus:notice", load);
    };
  }, []);

  return (
    <Section title="NOTICE BOARD">
      {state.loading ? (
        <Empty>Loading notices…</Empty>
      ) : state.failed ? (
        <Empty>Could not load notices.</Empty>
      ) : state.notices.length === 0 ? (
        <Empty>No active notices</Empty>
      ) : (
        <div className="flex flex-col gap-2">
          {state.notices.map((n) => (
            <div
              key={`${n.title}-${n.noticeDate}`}
              className="p-3"
              style={{
                background: "#F6F5F0",
                border: `1px solid ${C.line}`,
                borderTop: `3px solid ${AUDIENCE_TONE[n.audience] || C.ink}`,
              }}
            >
              <div className="f-sans text-sm font-medium mb-0.5">{n.title}</div>
              <div className="f-sans text-xs" style={{ color: C.inkSoft }}>
                {n.audience === "all" ? "Everyone" : titleCase(n.audience)} ·{" "}
                {formatDate(localDay(n.noticeDate))}
              </div>
            </div>
          ))}
        </div>
      )}
    </Section>
  );
}

function ActivityFeed() {
  const [state, setState] = useState({
    loading: true,
    events: [],
    failed: false,
  });
  useEffect(() => {
    let alive = true;
    api
      .get("/audit", { page: 1, limit: 5 })
      .then(
        (res) =>
          alive &&
          setState({
            loading: false,
            events: res?.events?.data || [],
            failed: false,
          }),
      )
      .catch(
        () => alive && setState({ loading: false, events: [], failed: true }),
      );
    return () => {
      alive = false;
    };
  }, []);

  return (
    <Section title="RECENT ACTIVITY">
      {state.loading ? (
        <Empty>Loading activity…</Empty>
      ) : state.failed ? (
        <Empty>Could not load activity.</Empty>
      ) : state.events.length === 0 ? (
        <Empty>No recorded activity yet</Empty>
      ) : (
        <div style={{ border: `1px solid ${C.line}` }}>
          {state.events.map((e, i) => {
            const role = e.actor === "system" ? "system" : e.role;
            return (
              <div
                key={e._id}
                className="grid px-4 py-2.5 items-center text-xs"
                style={{
                  gridTemplateColumns: "120px 1fr 90px",
                  borderBottom:
                    i < state.events.length - 1
                      ? `1px solid ${C.line}`
                      : "none",
                }}
              >
                <span className="f-mono" style={{ color: C.inkSoft }}>
                  {new Date(e.createdAt).toLocaleString(undefined, {
                    month: "short",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
                <span className="f-sans">
                  {ACTION_LABELS[e.action] || e.action}
                </span>
                {role ? <RoleBadge role={role} /> : <span />}
              </div>
            );
          })}
        </div>
      )}
    </Section>
  );
}

const Grid = ({ cols = 4, children }) => (
  <div className={`grid grid-cols-2 sm:grid-cols-${cols} gap-3`}>
    {children}
  </div>
);
const TwoUp = ({ children }) => (
  <div className="grid gap-6" style={{ gridTemplateColumns: "1fr 1fr" }}>
    {children}
  </div>
);

function LeadershipDashboard({ role }) {
  const canUsers = role === "owner";
  const data = useLoaders(
    {
      students: () => totalOf("/student", { status: "active" }, pag),
      teachers: () => totalOf("/teacher", { status: "active" }, pag),
      departments: () => totalOf("/department", { status: "active" }, pag),
      classes: () => totalOf("/class", { status: "active" }, classPag),
      users: () =>
        canUsers
          ? totalOf("/users/allusers", { status: "active" }, pag)
          : Promise.resolve(null),
    },
    [role],
  );
  return (
    <div className="flex flex-col gap-6">
      <Grid>
        {canUsers && (
          <MetricTile
            label="Active users"
            value={show(data.users)}
            tone={C.ink}
            mono={false}
          />
        )}
        <MetricTile
          label="Active students"
          value={show(data.students)}
          tone={C.green}
          mono={false}
        />
        <MetricTile
          label="Active teachers"
          value={show(data.teachers)}
          tone={C.brass}
          mono={false}
        />
        <MetricTile
          label="Departments"
          value={show(data.departments)}
          tone={C.inkSoft}
          mono={false}
        />
        {!canUsers && (
          <MetricTile
            label="Active classes"
            value={show(data.classes)}
            tone={C.ink}
            mono={false}
          />
        )}
      </Grid>
      <TwoUp>
        <ActivityFeed />
        <NoticeBoard />
      </TwoUp>
    </div>
  );
}

function HodDashboard({ user }) {
  const data = useLoaders(
    {
      department: async () => {
        const rows = await allRows("/department", (r) => r?.data || [], pag);
        return (rows || []).find((d) => d.hodName === user?.name) || false;
      },
      students: () => totalOf("/student", { status: "active" }, pag),
    },
    [user?.name],
  );
  const dept = data.department?.value || null;
  const deptInfo = useLoaders(
    {
      subjects: async () => {
        if (!dept) return null;
        const res = await api.get("/departmentsubject", {
          departmentCode: dept.departmentCode,
        });
        return (res?.data || []).filter(
          (r) => (r.status ?? "active") === "active",
        ).length;
      },
      classes: async () => {
        if (!dept) return null;
        const rows = await allRows(
          "/class",
          (r) => r?.response?.data || [],
          classPag,
        );
        return rows
          ? rows.filter(
              (c) => c.status === "active" && c.departmentName === dept.name,
            ).length
          : null;
      },
    },
    [dept?.departmentCode],
  );
  return (
    <div className="flex flex-col gap-6">
      <Grid cols={3}>
        <MetricTile
          label="Classes in my department"
          value={dept ? show(deptInfo.classes) : "—"}
          tone={C.brass}
          mono={false}
        />
        <MetricTile
          label="Subjects in my department"
          value={dept ? show(deptInfo.subjects) : "—"}
          tone={C.ink}
          mono={false}
        />
        <MetricTile
          label="Active students (all)"
          value={show(data.students)}
          tone={C.green}
          mono={false}
        />
      </Grid>
      <TwoUp>
        <Section title="MY DEPARTMENT">
          {!data.department ? (
            <Empty>Loading…</Empty>
          ) : dept ? (
            <div
              className="p-4"
              style={{ background: "#F6F5F0", border: `1px solid ${C.line}` }}
            >
              <div className="f-sans text-sm font-medium mb-1">{dept.name}</div>
              <div className="f-mono text-xs mb-3" style={{ color: C.inkSoft }}>
                {dept.departmentCode}
              </div>
              <StatusChip status={dept.status} />
            </div>
          ) : (
            <Empty>You are not assigned as the head of a department yet.</Empty>
          )}
        </Section>
        <NoticeBoard />
      </TwoUp>
    </div>
  );
}

function TeacherDashboard({ user }) {
  const dispatch = useDispatch();
  const id = user?.institutionalId || "";
  const assignments = useSelector(selectTeacherAssignments(id));
  useEffect(() => {
    if (id) dispatch(fetchTeacherAssignments(id));
  }, [dispatch, id]);

  const active = useMemo(
    () => assignments.filter((a) => a.status === "active"),
    [assignments],
  );
  const classes = new Set(active.map((a) => `${a.academicYear}|${a.className}`))
    .size;
  const subjects = new Set(active.map((a) => a.subjectName)).size;

  return (
    <div className="flex flex-col gap-6">
      <Grid cols={3}>
        <MetricTile
          label="My classes"
          value={String(classes)}
          tone={C.ink}
          mono={false}
        />
        <MetricTile
          label="My subjects"
          value={String(subjects)}
          tone={C.brass}
          mono={false}
        />
        <MetricTile
          label="Active assignments"
          value={String(active.length)}
          tone={C.green}
          mono={false}
        />
      </Grid>
      <Section title="MY ASSIGNMENTS">
        {active.length === 0 ? (
          <Empty>
            You have no active assignments. Ask an administrator to assign you
            to a class and subject.
          </Empty>
        ) : (
          <div style={{ border: `1px solid ${C.line}` }}>
            {active.map((a, i) => (
              <div
                key={a.teacherAssignmentId}
                className="grid px-4 py-3 items-center text-sm"
                style={{
                  gridTemplateColumns: "1fr 1fr 1fr",
                  borderBottom:
                    i < active.length - 1 ? `1px solid ${C.line}` : "none",
                }}
              >
                <span className="f-sans font-medium">{a.className}</span>
                <span className="f-sans text-xs" style={{ color: C.inkSoft }}>
                  {a.subjectName}
                </span>
                <span className="f-mono text-xs" style={{ color: C.inkSoft }}>
                  {a.academicYear}
                </span>
              </div>
            ))}
          </div>
        )}
      </Section>
      <NoticeBoard />
    </div>
  );
}

function AccountantDashboard() {
  const data = useLoaders(
    {
      payments: () => totalOf("/payment", {}, pag),
      obligations: () => totalOf("/feeobligation", {}, pag),
      outstanding: async () => {
        const rows = await allRows("/feeobligation", (r) => r?.data || [], pag);
        return rows
          ? rows.reduce((sum, o) => sum + (Number(o.amountDue) || 0), 0)
          : null;
      },
      collected: async () => {
        const rows = await allRows("/payment", (r) => r?.data || [], pag);
        if (!rows) return null;
        const now = new Date();
        return rows
          .filter((p) => {
            const d = new Date(p.paidAt);
            return (
              !/revers/i.test(p.status || "") &&
              d.getFullYear() === now.getFullYear() &&
              d.getMonth() === now.getMonth()
            );
          })
          .reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
      },
      recent: async () => {
        const res = await api.get("/payment", { page: 1, limit: 5 });
        return res?.data || [];
      },
    },
    [],
  );
  const recent = data.recent?.value || [];
  return (
    <div className="flex flex-col gap-6">
      <Grid>
        <MetricTile
          label="Collected this month"
          value={show(data.collected, formatINR)}
          tone={C.green}
        />
        <MetricTile
          label="Outstanding"
          value={show(data.outstanding, formatINR)}
          tone={C.amber}
        />
        <MetricTile
          label="Fee obligations"
          value={show(data.obligations)}
          tone={C.ink}
          mono={false}
        />
        <MetricTile
          label="Payments recorded"
          value={show(data.payments)}
          tone={C.brass}
          mono={false}
        />
      </Grid>
      <Section title="RECENT PAYMENTS">
        {!data.recent ? (
          <Empty>Loading payments…</Empty>
        ) : recent.length === 0 ? (
          <Empty>No payments recorded yet</Empty>
        ) : (
          <div style={{ border: `1px solid ${C.line}` }}>
            {recent.map((p, i) => (
              <div
                key={p.paymentId}
                className="grid px-4 py-3 text-sm items-center"
                style={{
                  gridTemplateColumns: "1.6fr 1fr 1fr 1fr",
                  borderBottom:
                    i < recent.length - 1 ? `1px solid ${C.line}` : "none",
                }}
              >
                <span className="f-sans font-medium">{p.name}</span>
                <span className="f-mono text-xs">{formatINR(p.amount)}</span>
                <StatusChip status={p.status} />
                <span className="f-sans text-xs" style={{ color: C.inkSoft }}>
                  {formatDate(localDay(p.paidAt))}
                </span>
              </div>
            ))}
          </div>
        )}
      </Section>
      <p className="f-sans text-xs" style={{ color: C.inkSoft }}>
        Totals are added up from the records themselves and are shown only when
        there are {MAX_SUM_ROWS} or fewer; otherwise they show "—".
      </p>
    </div>
  );
}

export function DashboardPage() {
  const user = useSelector(selectUser);
  const role = useSelector(selectRole);
  const institution = useSelector(selectInstitution);
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  let body;
  if (role === "owner" || role === "principal" || role === "admin")
    body = <LeadershipDashboard role={role} />;
  else if (role === "hod") body = <HodDashboard user={user} />;
  else if (role === "teacher") body = <TeacherDashboard user={user} />;
  else if (role === "accountant") body = <AccountantDashboard />;
  else
    body = (
      <div className="f-sans text-sm" style={{ color: C.inkSoft }}>
        No dashboard is configured for this role.
      </div>
    );

  return (
    <div>
      <PageHeader
        title={`${greeting}, ${user?.name?.split(" ")[0] || "there"}`}
        subtitle={`${institution?.name || "EduNexus"} · ${new Date().toLocaleDateString(
          undefined,
          {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
          },
        )}`}
      />
      {body}
    </div>
  );
}
