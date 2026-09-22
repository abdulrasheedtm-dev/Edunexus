import { useSelector } from "react-redux";
import {
  selectUser,
  selectRole,
  selectInstitution,
} from "../../store/slices/authSlice";
import { usePermission } from "../../hooks/usePermission";
import { C } from "../../src/components/ui/token";
import { MetricTile } from "../../src/components/ui/MetricTile";
import { PageHeader } from "../../src/components/ui/PageHeader";
import { StatusChip } from "../../src/components/ui/StatusChip";
import { RoleBadge } from "../../src/components/ui/RoleBadge";
const mockAuditEntries = [
  {
    id: 1,
    actor: "i.siddiqui",
    role: "admin",
    action: "Created student record",
    time: "11:42",
  },
  {
    id: 2,
    actor: "f.noor",
    role: "teacher",
    action: "Marked attendance — 11B",
    time: "11:38",
  },
  {
    id: 3,
    actor: "system",
    role: "system",
    action: "Redis cache warmed",
    time: "11:30",
  },
  {
    id: 4,
    actor: "a.khan",
    role: "principal",
    action: "Posted notice",
    time: "10:55",
  },
];
const mockNotices = [
  {
    id: 1,
    title: "Mid-term schedule posted",
    by: "Admin Office",
    tone: C.brass,
  },
  {
    id: 2,
    title: "Lab 3 closed for maintenance",
    by: "Facilities",
    tone: C.oxblood,
  },
  { id: 3, title: "Parent-teacher meet, Sat", by: "Principal", tone: C.ink },
];

function NoticeBoard({ notices }) {
  return (
    <div>
      <div className="f-sans text-xs mb-3" style={{ color: C.inkSoft }}>
        NOTICE BOARD
      </div>
      <div className="flex flex-col gap-2">
        {notices.map((n) => (
          <div
            key={n.id}
            className="p-3"
            style={{
              background: "#F6F5F0",
              borderTop: `3px solid ${n.tone}`,
              border: `1px solid ${C.line}`,
              borderTop: `3px solid ${n.tone}`,
            }}
          >
            <div className="f-sans text-sm font-medium mb-0.5">{n.title}</div>
            <div className="f-sans text-xs" style={{ color: C.inkSoft }}>
              {n.by}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
function AuditFeed({ entries }) {
  return (
    <div>
      <div className="f-sans text-xs mb-3" style={{ color: C.inkSoft }}>
        RECENT ACTIVITY
      </div>
      <div style={{ border: `1px solid ${C.line}` }}>
        {entries.map((e, i) => (
          <div
            key={e.id}
            className="grid px-4 py-2.5 items-center text-xs"
            style={{
              gridTemplateColumns: "50px 1fr 2fr 60px",
              borderBottom:
                i < entries.length - 1 ? `1px solid ${C.line}` : "none",
            }}
          >
            <span className="f-mono" style={{ color: C.inkSoft }}>
              {e.time}
            </span>
            <span className="f-sans">{e.actor}</span>
            <span className="f-sans" style={{ color: C.inkSoft }}>
              {e.action}
            </span>
            <RoleBadge role={e.role} />
          </div>
        ))}
      </div>
    </div>
  );
}
function OwnerDashboard({ institution }) {
  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <MetricTile
          label="Active tenants"
          value="1"
          tone={C.ink}
          mono={false}
        />
        <MetricTile
          label="Total students"
          value="1,284"
          tone={C.green}
          mono={false}
        />
        <MetricTile
          label="Total teachers"
          value="86"
          tone={C.brass}
          mono={false}
        />
        <MetricTile
          label="Departments"
          value="8"
          tone={C.inkSoft}
          mono={false}
        />
      </div>
      <div className="grid gap-6" style={{ gridTemplateColumns: "1fr 1fr" }}>
        <AuditFeed entries={mockAuditEntries} />
        <NoticeBoard notices={mockNotices} />
      </div>
    </div>
  );
}
function PrincipalDashboard() {
  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <MetricTile
          label="Total students"
          value="1,284"
          tone={C.green}
          mono={false}
        />
        <MetricTile
          label="Total teachers"
          value="86"
          tone={C.ink}
          mono={false}
        />
        <MetricTile label="Departments" value="8" tone={C.brass} mono={false} />
        <MetricTile
          label="Today's attendance"
          value="91"
          unit="%"
          tone={C.green}
        />
      </div>
      <div className="grid gap-6" style={{ gridTemplateColumns: "1fr 1fr" }}>
        <AuditFeed entries={mockAuditEntries} />
        <NoticeBoard notices={mockNotices} />
      </div>
    </div>
  );
}
function AdminDashboard() {
  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <MetricTile
          label="Students"
          value="1,284"
          tone={C.green}
          mono={false}
        />
        <MetricTile label="Teachers" value="86" tone={C.ink} mono={false} />
        <MetricTile label="Staff" value="24" tone={C.brass} mono={false} />
        <MetricTile
          label="Open notices"
          value="3"
          tone={C.amber}
          mono={false}
        />
      </div>
      <div className="grid gap-6" style={{ gridTemplateColumns: "1fr 1fr" }}>
        <AuditFeed entries={mockAuditEntries} />
        <NoticeBoard notices={mockNotices} />
      </div>
    </div>
  );
}
function HodDashboard() {
  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <MetricTile
          label="Dept. teachers"
          value="12"
          tone={C.ink}
          mono={false}
        />
        <MetricTile
          label="Dept. classes"
          value="6"
          tone={C.brass}
          mono={false}
        />
        <MetricTile
          label="Dept. students"
          value="184"
          tone={C.green}
          mono={false}
        />
      </div>
      <div className="grid gap-6" style={{ gridTemplateColumns: "1fr 1fr" }}>
        <div>
          <div className="f-sans text-xs mb-3" style={{ color: C.inkSoft }}>
            DEPARTMENT OVERVIEW
          </div>
          <div
            className="p-4"
            style={{ background: "#F6F5F0", border: `1px solid ${C.line}` }}
          >
            <div className="f-sans text-sm font-medium mb-1">
              Computer Science
            </div>
            <div className="f-sans text-xs mb-3" style={{ color: C.inkSoft }}>
              Academic Year 2025–26
            </div>
            <div className="flex gap-2">
              <StatusChip status="active" />
            </div>
          </div>
        </div>
        <NoticeBoard notices={mockNotices.slice(0, 2)} />
      </div>
    </div>
  );
}
function TeacherDashboard() {
  const mockAssignments = [
    {
      id: 1,
      class: "Grade 11-B",
      subject: "Physics",
      period: "Period 4 · 11:00–11:45",
    },
    {
      id: 2,
      class: "Grade 10-A",
      subject: "Mathematics",
      period: "Period 6 · 12:40–13:25",
    },
  ];
  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <MetricTile label="My classes" value="2" tone={C.ink} mono={false} />
        <MetricTile label="My subjects" value="2" tone={C.brass} mono={false} />
        <MetricTile
          label="Today's periods"
          value="2"
          tone={C.green}
          mono={false}
        />
      </div>
      <div>
        <div className="f-sans text-xs mb-3" style={{ color: C.inkSoft }}>
          TODAY'S ASSIGNMENTS
        </div>
        <div style={{ border: `1px solid ${C.line}` }}>
          {mockAssignments.map((a, i) => (
            <div
              key={a.id}
              className="grid px-4 py-3 items-center text-sm"
              style={{
                gridTemplateColumns: "1fr 1fr 1.4fr",
                borderBottom:
                  i < mockAssignments.length - 1
                    ? `1px solid ${C.line}`
                    : "none",
              }}
            >
              <span className="f-sans font-medium">{a.class}</span>
              <span className="f-sans text-xs" style={{ color: C.inkSoft }}>
                {a.subject}
              </span>
              <span className="f-mono text-xs" style={{ color: C.inkSoft }}>
                {a.period}
              </span>
            </div>
          ))}
        </div>
      </div>

      <NoticeBoard notices={mockNotices.slice(0, 2)} />
    </div>
  );
}
function AccountantDashboard() {
  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <MetricTile
          label="Collected this month"
          value="8,42,000"
          unit="INR"
          tone={C.green}
        />
        <MetricTile
          label="Pending obligations"
          value="124"
          tone={C.amber}
          mono={false}
        />
        <MetricTile label="Overdue" value="18" tone={C.oxblood} mono={false} />
      </div>
      <div>
        <div className="f-sans text-xs mb-3" style={{ color: C.inkSoft }}>
          RECENT PAYMENTS
        </div>
        <div style={{ border: `1px solid ${C.line}` }}>
          {[
            {
              name: "Zara Ahmed",
              amount: "12,000",
              status: "active",
              date: "Today",
            },
            {
              name: "Yusuf Rahman",
              amount: "8,500",
              status: "active",
              date: "Yesterday",
            },
            {
              name: "Omar Siddiqui",
              amount: "15,000",
              status: "inactive",
              date: "Mar 28",
            },
          ].map((p, i, arr) => (
            <div
              key={p.name}
              className="grid px-4 py-3 text-sm items-center"
              style={{
                gridTemplateColumns: "1.6fr 1fr 1fr 1fr",
                borderBottom:
                  i < arr.length - 1 ? `1px solid ${C.line}` : "none",
              }}
            >
              <span className="f-sans font-medium">{p.name}</span>
              <span className="f-mono text-xs">INR {p.amount}</span>
              <StatusChip status={p.status} />
              <span className="f-sans text-xs" style={{ color: C.inkSoft }}>
                {p.date}
              </span>
            </div>
          ))}
        </div>
      </div>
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
  const dashboardMap = {
    owner: <OwnerDashboard institution={institution} />,
    principal: <PrincipalDashboard />,
    admin: <AdminDashboard />,
    hod: <HodDashboard />,
    teacher: <TeacherDashboard />,
    accountant: <AccountantDashboard />,
  };
  const roleDashboard = dashboardMap[role] || (
    <div className="f-sans text-sm" style={{ color: C.inkSoft }}>
      No dashboard configured for this role.
    </div>
  );
  return (
    <div>
      <PageHeader
        title={`${greeting}, ${user?.name?.split(" ")[0] || "there"}`}
        subtitle={`${institution?.name || "EduNexus"} · ${new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}`}
      />
      {roleDashboard}
    </div>
  );
}
