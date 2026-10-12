const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const Student = require("../../models/student");
exports.resolveStudentId = async (
  authenticatedInstitutionId,
  institutionalId,
) => {
  if (!authenticatedInstitutionId || !institutionalId) {
    throw new InvalidRequestError();
  }
  let retrievedStudent;
  try {
    retrievedStudent = await Student.findOne({
      institutionId: authenticatedInstitutionId,
      institutionalId: institutionalId,
    }).select("_id institutionId");
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedStudent) {
    throw new ResourceUnavailableError();
  }
  const data = {
    studentId: retrievedStudent._id.toString(),
    institutionId: retrievedStudent.institutionId.toString(),
  };
  return data;
};
