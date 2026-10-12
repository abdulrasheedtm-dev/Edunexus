const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const StudentEnrollment = require("../../models/studentenrollment");
exports.getStudentEnrollment = async (
  studentId,
  authenticatedInstitutionId,
) => {
  if (!studentId || !authenticatedInstitutionId) {
    throw new InvalidRequestError();
  }
  let retrievedEnrollment;
  try {
    retrievedEnrollment = await StudentEnrollment.find({
      studentId: studentId,
      institutionId: authenticatedInstitutionId,
    })
      .populate("classId", "name")
      .populate("academicYearId", "label");
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  const retrievedStudentEnrollment = retrievedEnrollment.map((enrollment) => ({
    className: enrollment.classId?.name,
    acadmicYear: enrollment.academicYearId?.label,
    status: enrollment.status,
  }));
  return retrievedStudentEnrollment;
};
