const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const TeacherAssignment = require("../../models/teacherassignment");
exports.getTeacherAssignment = async (
  teacherId,
  authenticatedInstitutionId,
) => {
  if (!teacherId || !authenticatedInstitutionId) {
    throw new InvalidRequestError();
  }
  let retrievedTeacherAssignment;
  try {
    retrievedTeacherAssignment = await TeacherAssignment.find({
      teacherId: teacherId,
      institutionId: authenticatedInstitutionId,
    })
      .populate("classId", "name")
      .populate("subjectId", "name")
      .populate("academicYearId", "label");
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  const teacherAssignments = retrievedTeacherAssignment.map((assignments) => ({
    className: assignments.classId?.name,
    subjectName: assignments.subjectId?.name,
    academicYear: assignments.academicYearId?.label,
    status: assignments.status,
  }));
  return teacherAssignments;
};
