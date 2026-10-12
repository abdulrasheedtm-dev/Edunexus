const resolveTeacherAssignmentId = require("../service/teacherAssignment.service/resolveteacherassignmentid.service");
const teacherAssignmentIdResolver = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const academicYearId = req.resolvedAcademicYearId;
  const subjectId = req.resolvedSubjectId;
  const classId = req.resolvedClassId;
  const teacherId = req.resolvedTeacherId;
  const retrievedTeacherAssignment =
    await resolveTeacherAssignmentId.resolveTeacherAssignmentId(
      authenticatedInstitutionId,
      teacherId,
      classId,
      subjectId,
      academicYearId,
    );
  req.resolvedTeacherAssignmentId =
    retrievedTeacherAssignment.teacherAssignmentId;
  req.resolvedInstitutionId = retrievedTeacherAssignment.institutionId;
  next();
};
module.exports = teacherAssignmentIdResolver;
