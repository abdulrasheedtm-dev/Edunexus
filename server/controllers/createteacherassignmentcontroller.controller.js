const teacherAssignmentServices = require("../service/teacherAssignment.service/teacherassignmenthandler");
exports.createTeacherAssigmentController = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const academicYearId = req.resolvedAcademicYearId;
  const subjectId = req.resolvedSubjectId;
  const classId = req.resolvedClassId;
  const teacherId = req.resolvedTeacherId;
  const data = {
    teacherId: teacherId,
    subjectId: subjectId,
    classId: classId,
    academicYearId: academicYearId,
  };
  await teacherAssignmentServices.createTeacherAssignment(
    data,
    authenticatedInstitutionId,
  );
  return res.sendStatus(201);
};
