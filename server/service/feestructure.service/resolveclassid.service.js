const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const Class = require("../../models/class");
exports.resolveClassId = async (
  authenticatedInstitutionId,
  className,
  academicYearId,
  departmentId,
) => {
  if (
    !authenticatedInstitutionId ||
    !className ||
    !academicYearId ||
    !departmentId
  ) {
    throw new InvalidRequestError();
  }
  let retrievedClass;
  try {
    retrievedClass = await Class.findOne({
      institutionId: authenticatedInstitutionId,
      name: className,
      academicYearId: academicYearId,
      departmentId: departmentId,
    });
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedClass) {
    throw new ResourceUnavailableError();
  }
  const resolvedClassId = retrievedClass._id.toString();
  return resolvedClassId;
};
