const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const StudentEnrollment = require("../../models/studentenrollment");
exports.resolveStudentEnrollmentId = async (
  authenticatedInstitutionId,
  studentId,
  academicYearId,
  status,
) => {
  if (!authenticatedInstitutionId || !studentId || !academicYearId || !status) {
    throw new InvalidRequestError();
  }
  let retrievedStudentEnrollment;
  try {
    retrievedStudentEnrollment = await StudentEnrollment.findOne({
      institutionId: authenticatedInstitutionId,
      studentId: studentId,
      academicYearId: academicYearId,
      status: status,
    }).select("_id institutionId");
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedStudentEnrollment) {
    throw new ResourceUnavailableError();
  }
  const data = {
    institutionId: retrievedStudentEnrollment.institutionId.toString(),
    studentEnrollmentId: retrievedStudentEnrollment._id.toString(),
  };
  return data;
};
