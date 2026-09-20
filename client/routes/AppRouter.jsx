import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet,
} from "react-router-dom";
import { useSelector } from "react-redux";
import {
  selectIsLoggedIn,
  selectMustChangePwd,
} from "../store/slices/authSlice";
import { AppLayout } from "../src/components/layouts/AppLayout";
import { LoginPage } from "../pages/auth/LoginPage";
import { PasswordChangePage } from "../pages/auth/PasswordChangePage";
import { DashboardPage } from "../pages/dashboard/DashboardPage";
// import { InstitutionPage }   from "../pages/institution/InstitutionPage";
// import { UsersPage }         from "../pages/users/UsersPage";
// import { DepartmentsPage }   from "../pages/departments/DepartmentsPage";
// import { AcademicYearsPage } from "../pages/academicYears/AcademicYearsPage";
// import { ClassesPage }       from "../pages/classes/ClassesPage";
// import { SubjectsPage }      from "../pages/subjects/SubjectsPage";
// import { StudentsPage }      from "../pages/students/StudentsPage";
// import { TeachersPage }      from "../pages/teachers/TeachersPage";
// import { AttendancePage }    from "../pages/attendance/AttendancePage";
// import { AssessmentsPage }   from "../pages/assessments/AssessmentsPage";
// import { AuditPage }         from "../pages/audit/AuditPage";
function GuestGuard() {
  const isLoggedIn = useSelector(selectIsLoggedIn);
  const mustChangePassword = useSelector(selectMustChangePwd);
  if (isLoggedIn && !mustChangePassword) {
    return <Navigate to="/dashboard" replace />;
  }
  return <Outlet />;
}
function AuthGuard() {
  const isLoggedIn = useSelector(selectIsLoggedIn);
  const mustChangePassword = useSelector(selectMustChangePwd);
  if (!isLoggedIn) {
    return <Navigate to="/login" replace />;
  }
  if (mustChangePassword) {
    return <Navigate to="/change-password" replace />;
  }
  return <AppLayout />;
}
export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<GuestGuard />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/change-password" element={<PasswordChangePage />} />
        </Route>
        <Route element={<AuthGuard />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route
            path="/institution"
            element={
              <div className="f-sans p-4" style={{ color: "#3A4F63" }}>
                Institution — coming soon
              </div>
            }
          />
          <Route
            path="/users"
            element={
              <div className="f-sans p-4" style={{ color: "#3A4F63" }}>
                Users — coming soon
              </div>
            }
          />
          <Route
            path="/departments"
            element={
              <div className="f-sans p-4" style={{ color: "#3A4F63" }}>
                Departments — coming soon
              </div>
            }
          />
          <Route
            path="/academic-years"
            element={
              <div className="f-sans p-4" style={{ color: "#3A4F63" }}>
                Academic Years — coming soon
              </div>
            }
          />
          <Route
            path="/classes"
            element={
              <div className="f-sans p-4" style={{ color: "#3A4F63" }}>
                Classes — coming soon
              </div>
            }
          />
          <Route
            path="/subjects"
            element={
              <div className="f-sans p-4" style={{ color: "#3A4F63" }}>
                Subjects — coming soon
              </div>
            }
          />
          <Route
            path="/students"
            element={
              <div className="f-sans p-4" style={{ color: "#3A4F63" }}>
                Students — coming soon
              </div>
            }
          />
          <Route
            path="/teachers"
            element={
              <div className="f-sans p-4" style={{ color: "#3A4F63" }}>
                Teachers — coming soon
              </div>
            }
          />
          <Route
            path="/attendance"
            element={
              <div className="f-sans p-4" style={{ color: "#3A4F63" }}>
                Attendance — coming soon
              </div>
            }
          />
          <Route
            path="/assessments"
            element={
              <div className="f-sans p-4" style={{ color: "#3A4F63" }}>
                Assessments — coming soon
              </div>
            }
          />
          <Route
            path="/audit"
            element={
              <div className="f-sans p-4" style={{ color: "#3A4F63" }}>
                Audit Log — coming soon
              </div>
            }
          />
        </Route>
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
