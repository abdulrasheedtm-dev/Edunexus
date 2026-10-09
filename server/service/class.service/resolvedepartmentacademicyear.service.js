const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const Department = require("../../models/department");
const AcademicYear = require("../../models/academicyear");
exports.resolveDepartmentAndAcademicYear = async (
  authenticatedInstitutionId,
  academicYear,
  departmetName,
) => {
  if (!authenticatedInstitutionId || !academicYear || !departmetName) {
    throw new InvalidRequestError();
  }
  let retrievedDepartment;
  try {
    retrievedDepartment = await Department.findOne({
      institutionId: authenticatedInstitutionId,
      name: departmetName,
    });
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedDepartment) {
    throw new ResourceUnavailableError();
  }
  let retrievedAcademicYear;
  try {
    retrievedAcademicYear = await AcademicYear.findOne({
      institutionId: authenticatedInstitutionId,
      label: academicYear,
    });
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedAcademicYear) {
    throw new ResourceUnavailableError();
  }
  const data = {
    departmentId: retrievedDepartment._id.toString(),
    academicYearId: retrievedAcademicYear._id.toString(),
    departmentName: retrievedDepartment.name,
    academicYearLabel: retrievedAcademicYear.label,
  };
  return data;
};
