const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const TeacherAssignment = require("../../models/teacherassignment");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
exports.resolveTeacherAssignmentId = async (
  authenticatedInstitutionId,
  teacherId,
  classId,
  subjectId,
  academicYearId,
) => {
  if (
    !authenticatedInstitutionId ||
    !teacherId ||
    !classId ||
    !subjectId ||
    !academicYearId
  ) {
    throw new InvalidRequestError();
  }
  let retrievedTeacherAssignment;
  try {
    retrievedTeacherAssignment = await TeacherAssignment.findOne({
      institutionId: authenticatedInstitutionId,
      teacherId: teacherId,
      classId: classId,
      subjectId: subjectId,
      academicYearId: academicYearId,
    }).select("_id institutionId");
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedTeacherAssignment) {
    throw new ResourceUnavailableError();
  }
  const data = {
    teacherAssignmentId: retrievedTeacherAssignment._id.toString(),
    institutionId: retrievedTeacherAssignment.institutionId.toString(),
  };
  return data;
};
