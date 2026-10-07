const resolveDepartment = require("../service/assessment.service/resolvedepartment.service");
const createAttendanceTargetContext = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const classId = req.resolvedClassId;
  const subjectId = req.resolvedSubjectId;
  const academicYearId = req.resolvedAcademicYearId;
  const resolvedRole = req.userContext.role;
  if (resolvedRole === "owner") {
    const targetScopeContext = {
      scope: "Institution",
      institutionId: authenticatedInstitutionId,
    };
    req.targetScopeContext = targetScopeContext;
    return next();
  }
  if (resolvedRole === "principal") {
    const targetScopeContext = {
      scope: "Institution",
      institutionId: authenticatedInstitutionId,
    };
    req.targetScopeContext = targetScopeContext;
    return next();
  }
  if (resolvedRole === "admin") {
    const targetScopeContext = {
      scope: "Institution",
      institutionId: authenticatedInstitutionId,
    };
    req.targetScopeContext = targetScopeContext;
    return next();
  }
  if (resolvedRole === "accountant") {
    const targetScopeContext = {
      scope: "Institution",
      institutionId: authenticatedInstitutionId,
    };
    req.targetScopeContext = targetScopeContext;
    return next();
  }
  if (resolvedRole === "hod") {
    const resolvedDepartmentId = await resolveDepartment.resolveDepartment(
      authenticatedInstitutionId,
      classId,
    );
    const targetScopeContext = {
      scope: "Department",
      institutionId: authenticatedInstitutionId,
      departmentId: resolvedDepartmentId,
    };
    req.targetScopeContext = targetScopeContext;
    return next();
  }
  if (resolvedRole === "teacher") {
    const targetScopeContext = {
      scope: "TeacherAssignment",
      institutionId: authenticatedInstitutionId,
      classId: classId,
      subjectId: subjectId,
      academicYearId: academicYearId,
    };
    req.targetScopeContext = targetScopeContext;
    return next();
  }
};
module.exports = createAttendanceTargetContext;
