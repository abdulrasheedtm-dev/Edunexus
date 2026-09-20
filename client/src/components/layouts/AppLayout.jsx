import { useDispatch, useSelector } from "react-redux";
import { useNavigate, Outlet, useLocation } from "react-router-dom";
import {
  selectUser,
  selectRole,
  selectInstitution,
  logout,
} from "../../../store/slices/authSlice";
import { usePermission } from "../../../hooks/usePermission";
import { Header } from "../ui/Header";
import { NavRail } from "../ui/NavRail";
const NAV_CONFIG = [
  {
    key: "/dashboard",
    label: "Dashboard",
    always: true,
  },
  {
    key: "/institution",
    label: "Institution",
    permissions: ["institute.read"],
  },
  {
    key: "/users",
    label: "Users",
    permissions: ["role.read", "role.assign"],
  },
  {
    key: "/departments",
    label: "Departments",
    permissions: ["department.read"],
  },
  {
    key: "/academic-years",
    label: "Academic years",
    permissions: ["academic_year.read"],
  },
  {
    key: "/classes",
    label: "Classes",
    permissions: ["class.read"],
  },
  {
    key: "/subjects",
    label: "Subjects",
    permissions: ["subject.read"],
  },
  {
    key: "/students",
    label: "Students",
    permissions: ["student.read"],
  },
  {
    key: "/teachers",
    label: "Teachers",
    permissions: ["teacher.read"],
  },
  {
    key: "/attendance",
    label: "Attendance",
    permissions: ["attendance.read", "attendance.mark"],
  },
  {
    key: "/assessments",
    label: "Assessments",
    permissions: ["marks.read", "marks.create"],
  },
  {
    key: "/audit",
    label: "Audit log",
    permissions: ["audit.read"],
  },
];

export function AppLayout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const user = useSelector(selectUser);
  const role = useSelector(selectRole);
  const institution = useSelector(selectInstitution);
  const can = usePermission();
  const navItems = NAV_CONFIG.filter((item) => {
    if (item.always) return true;
    return item.permissions?.some((p) => can(p));
  }).map((item) => ({ key: item.key, label: item.label }));
  function handleNav(path) {
    navigate(path);
  }
  async function handleLogout() {
    await dispatch(logout());
    navigate("/login", { replace: true });
  }
  return (
    <div
      className="f-sans flex flex-col min-h-screen"
      style={{ background: "#EDEEE8" }}
    >
      <Header
        institutionName={institution?.name || "EduNexus"}
        userName={user?.name}
        userRole={role}
        live
      />
      <div className="flex flex-1 overflow-hidden">
        <NavRail
          navItems={navItems}
          active={location.pathname}
          onChange={handleNav}
          userName={user?.name}
          userRole={role}
          institutionalId={user?.institutionalId}
        />
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
