const ForbiddenError = require("../errors/forbiddenerror");
const createMarkTargetContext = async (req, res, next) => {
  const resolvedDepartmentId = req.resolvedDepartmentId;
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
  if (resolvedRole === "hod") {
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
  return next(new ForbiddenError());
};
module.exports = createMarkTargetContext;
