const resolveDepartment = require("../service/assessment.service/resolvedepartment.service");
const resolvedIds = require("../service/attendance.service/attendancetargetscoperesolver.service");
const existingAttendanceTargetContext = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const resolvedAttendanceId = req.resolvedAttendanceId;
  const { institutionId, classId, subjectId, academicYearId } =
    await resolvedIds.attendanceScopeResolver(
      authenticatedInstitutionId,
      resolvedAttendanceId,
    );
  const resolvedRole = req.userContext.role;
  if (resolvedRole === "owner") {
    const targetScopeContext = {
      scope: "Institution",
      institutionId: institutionId,
    };
    req.targetScopeContext = targetScopeContext;
    return next();
  }
  if (resolvedRole === "principal") {
    const targetScopeContext = {
      scope: "Institution",
      institutionId: institutionId,
    };
    req.targetScopeContext = targetScopeContext;
    return next();
  }
  if (resolvedRole === "admin") {
    const targetScopeContext = {
      scope: "Institution",
      institutionId: institutionId,
    };
    req.targetScopeContext = targetScopeContext;
    return next();
  }
  if (resolvedRole === "accountant") {
    const targetScopeContext = {
      scope: "Institution",
      institutionId: institutionId,
    };
    req.targetScopeContext = targetScopeContext;
    return next();
  }
  if (resolvedRole === "hod") {
    const resolvedDepartmentId = await resolveDepartment.resolveDepartment(
      institutionId,
      classId,
    );
    const targetScopeContext = {
      scope: "Department",
      institutionId: institutionId,
      departmentId: resolvedDepartmentId,
    };
    req.targetScopeContext = targetScopeContext;
    return next();
  }
  if (resolvedRole === "teacher") {
    const targetScopeContext = {
      scope: "TeacherAssignment",
      institutionId: institutionId,
      classId: classId,
      subjectId: subjectId,
      academicYearId: academicYearId,
    };
    req.targetScopeContext = targetScopeContext;
    return next();
  }
};
module.exports = existingAttendanceTargetContext;
