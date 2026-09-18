const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const Teacher = require("../../models/teacher");
exports.checkTeacherAvailability = async (
  authenticatedInstitutionId,
  authenticatedUserId,
) => {
  if (!authenticatedInstitutionId || !authenticatedUserId) {
    throw new InvalidRequestError();
  }
  let retrievedTeacher;
  try {
    retrievedTeacher = await Teacher.findOne({
      institutionId: authenticatedInstitutionId,
      userId: authenticatedUserId,
      status: "active",
    });
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (retrievedTeacher) {
    return false;
  }
  return true;
};
