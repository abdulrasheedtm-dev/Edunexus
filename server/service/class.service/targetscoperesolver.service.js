const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const Class = require("../../models/class");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
exports.resolveClassTargetScope = async (
  authenticatedInstitutionId,
  classId,
) => {
  if (!authenticatedInstitutionId || !classId) {
    throw new InvalidRequestError();
  }
  let retrievedClass;
  try {
    retrievedClass = await Class.findOne({
      institutionId: authenticatedInstitutionId,
      _id: classId,
    }).select("institutionId departmentId academicYearId");
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedClass) {
    throw new ResourceUnavailableError();
  }
  const returnData = {
    institutionId: retrievedClass.institutionId.toString(),
    departmentId: retrievedClass.departmentId.toString(),
    academicYearId: retrievedClass.academicYearId.toString(),
  };
  return returnData;
};
