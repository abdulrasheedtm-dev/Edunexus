import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet,
  useLocation,
} from "react-router-dom";
import { useSelector } from "react-redux";
import {
  selectIsLoggedIn,
  selectMustChangePwd,
} from "../store/slices/authSlice";
import { AppLayout } from "../src/components/layouts/AppLayout";
import { LoginPage } from "../pages/auth/LoginPage";
import { PasswordChangePage } from "../pages/auth/PasswordChangePage";
import { OnboardingPage } from "../pages/onboarding/OnboardingPage";
import { DashboardPage } from "../pages/dashboard/DashboardPage";
import { InstitutionPage } from "../pages/institution/InstitutionPage";
import { UsersPage } from "../pages/users/UsersPage";
import { DepartmentsPage } from "../pages/departments/DepartmentsPage";
import { AcademicYearsPage } from "../pages/acadamicYears/AcademicYearsPage";
import { ClassesPage } from "../pages/classes/ClassesPage";
import { SubjectsPage } from "../pages/subjects/SubjectsPage";
import { StudentsPage } from "../pages/students/StudentsPage";
import { TeachersPage } from "../pages/teachers/TeachersPage";
import { AttendancePage } from "../pages/attendance/AttendancePage";
import { AssessmentsPage } from "../pages/assessments/AssessmentsPage";
import { MarksPage } from "../pages/marks/MarksPage";
import { NoticesPage } from "../pages/notices/NoticesPage";
import { FeesPage } from "../pages/fees/FeesPage";
import { ObligationsPage } from "../pages/fees/ObligationsPage";
import { PaymentsPage } from "../pages/fees/PaymentsPage";
import { AuditPage } from "../pages/audit/Auditpage";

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
  const location = useLocation();
  if (!isLoggedIn) {
    return <Navigate to="/login" replace state={{ from: location }} />;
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
        <Route path="/onboarding" element={<OnboardingPage />} />
        <Route element={<GuestGuard />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/change-password" element={<PasswordChangePage />} />
        </Route>
        <Route element={<AuthGuard />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/institution" element={<InstitutionPage />} />
          <Route path="/users" element={<UsersPage />} />
          <Route path="/departments" element={<DepartmentsPage />} />
          <Route path="/academic-years" element={<AcademicYearsPage />} />
          <Route path="/classes" element={<ClassesPage />} />
          <Route path="/subjects" element={<SubjectsPage />} />
          <Route path="/students" element={<StudentsPage />} />
          <Route path="/teachers" element={<TeachersPage />} />
          <Route path="/attendance" element={<AttendancePage />} />
          <Route path="/assessments" element={<AssessmentsPage />} />
          <Route path="/marks" element={<MarksPage />} />
          <Route path="/notices" element={<NoticesPage />} />
          <Route path="/fees" element={<FeesPage />} />
          <Route path="/obligations" element={<ObligationsPage />} />
          <Route path="/payments" element={<PaymentsPage />} />
          <Route path="/audit" element={<AuditPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
