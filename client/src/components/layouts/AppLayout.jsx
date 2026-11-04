import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, Outlet, useLocation } from "react-router-dom";
import {
  selectUser,
  selectRole,
  selectInstitution,
  selectInstituteCode,
  logout,
  logoutAll,
  sessionExpired,
} from "../../../store/slices/authSlice";
import { addToast } from "../../../store/slices/toastSlice";
import {
  fetchInstitution,
  selectInstitutionStatus,
} from "../../../store/slices/institutionSlice";
import { usePermission } from "../../../hooks/usePermission";
import {
  connectSocket,
  disconnectSocket,
  reconnectSocket,
} from "../../../services/socket";
import { getAccessToken, refreshSession } from "../../../services/api";
import { Header } from "../ui/Header";
import { NavRail } from "../ui/NavRail";
import { ToastContainer } from "../ui/ToastContainer";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/Button";
import { C } from "../ui/token";

const NAV_CONFIG = [
  { key: "/dashboard", label: "Dashboard", always: true },
  { key: "/institution", label: "Institution", perm: "institution.read" },
  { key: "/users", label: "Users", perm: "user.read" },
  { key: "/departments", label: "Departments", perm: "department.read" },
  {
    key: "/academic-years",
    label: "Academic years",
    perm: "academic_year.read",
  },
  { key: "/classes", label: "Classes", perm: "class.read" },
  { key: "/subjects", label: "Subjects", perm: "subject.read" },
  { key: "/students", label: "Students", perm: "student.read" },
  { key: "/teachers", label: "Teachers", perm: "teacher.read" },
  { key: "/attendance", label: "Attendance", perm: "attendance.read" },
  { key: "/assessments", label: "Assessments", perm: "assessment.read" },
  { key: "/marks", label: "Marks", perm: "marks.read" },
  { key: "/notices", label: "Notices", perm: "notice.read" },
  { key: "/fees", label: "Fee structure", perm: "feestructure.read" },
  { key: "/obligations", label: "Fee obligations", perm: "feeobligation.read" },
  { key: "/payments", label: "Payments", perm: "payment.read" },
  { key: "/audit", label: "Audit log", perm: "audit.read" },
];

export function AppLayout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const user = useSelector(selectUser);
  const role = useSelector(selectRole);
  const institution = useSelector(selectInstitution);
  const instituteCode = useSelector(selectInstituteCode);
  const institutionStatus = useSelector(selectInstitutionStatus);
  const can = usePermission();

  const [confirmSignOut, setConfirmSignOut] = useState(null);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    if (
      can("institution.read") &&
      instituteCode &&
      institutionStatus === "idle"
    )
      dispatch(fetchInstitution());
  }, [dispatch, role, instituteCode, institutionStatus]);

  const pathRef = useRef(location.pathname);
  useEffect(() => {
    pathRef.current = location.pathname;
  }, [location.pathname]);

  const navItems = NAV_CONFIG.filter(
    (item) => item.always || (item.perm && can(item.perm)),
  ).map((item) => ({ key: item.key, label: item.label }));

  useEffect(() => {
    const token = getAccessToken();
    if (!token) return;

    connectSocket(token, (event, payload) => {
      if (event === "SOCKET_AUTH_LOST") {
        refreshSession()
          .then(() => reconnectSocket())
          .catch(() => dispatch(sessionExpired()));
        return;
      }
      if (event === "NOTICE_PUBLISHED") {
        window.dispatchEvent(
          new CustomEvent("edunexus:notice", { detail: payload }),
        );
        if (!pathRef.current.startsWith("/dashboard")) {
          dispatch(
            addToast({
              type: "notice",
              title: "New notice",
              message: payload?.title || "A new notice has been posted.",
            }),
          );
        }
      }
    });

    return () => {
      disconnectSocket();
    };
  }, [user?.userId, dispatch]);

  async function handleConfirmedSignOut() {
    const everywhere = confirmSignOut === "all";
    setSigningOut(true);
    disconnectSocket();
    await dispatch(everywhere ? logoutAll() : logout());
    setSigningOut(false);
    setConfirmSignOut(null);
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
        onLogout={() => setConfirmSignOut("one")}
        onLogoutAll={() => setConfirmSignOut("all")}
        live
      />
      <div className="flex flex-1 overflow-hidden">
        <NavRail
          navItems={navItems}
          active={location.pathname}
          onChange={(path) => navigate(path)}
          userName={user?.name}
          userRole={role}
          institutionalId={user?.institutionalId}
        />
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>

      <ToastContainer />

      <Modal
        open={confirmSignOut !== null}
        title={
          confirmSignOut === "all" ? "Sign out of all devices?" : "Sign out?"
        }
        onClose={() => !signingOut && setConfirmSignOut(null)}
        width={420}
      >
        <div
          className="f-sans text-sm mb-6"
          style={{ color: C.inkSoft, lineHeight: 1.6 }}
        >
          {confirmSignOut === "all"
            ? "This ends your session on every device and browser where you are signed in, including this one. Anyone using your account elsewhere will have to sign in again."
            : "You will be signed out on this device. Your other devices stay signed in."}
        </div>
        <div
          className="flex justify-end gap-3 pt-4"
          style={{ borderTop: `1px solid ${C.line}` }}
        >
          <Button
            variant="secondary"
            onClick={() => setConfirmSignOut(null)}
            disabled={signingOut}
          >
            Cancel
          </Button>
          <Button
            variant={confirmSignOut === "all" ? "danger" : "primary"}
            onClick={handleConfirmedSignOut}
            disabled={signingOut}
          >
            {signingOut
              ? "Signing out…"
              : confirmSignOut === "all"
                ? "Yes, sign out everywhere"
                : "Yes, sign out"}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
