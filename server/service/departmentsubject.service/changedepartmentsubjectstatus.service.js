const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const BadRequestError = require("../../errors/badrequest");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const ConflictError = require("../../errors/conflicterror");
const DepartmentSubject = require("../../models/departmentsubject");
exports.changeDepartmentSubjectStatus = async (
  data,
  authenticatedInstitutionId,
) => {
  if (!data || !authenticatedInstitutionId || !data.departmentSubjectId) {
    throw new InvalidRequestError();
  }
  if (data.status !== "active" && data.status !== "inactive") {
    throw new BadRequestError();
  }
  let retrievedDepartmentSubject;
  try {
    retrievedDepartmentSubject = await DepartmentSubject.findById(
      data.departmentSubjectId,
    );
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedDepartmentSubject) {
    throw new ResourceUnavailableError();
  }
  if (
    retrievedDepartmentSubject.institutionId.toString() !==
    authenticatedInstitutionId
  ) {
    throw new ResourceUnavailableError();
  }
  let updatedStatus;
  try {
    updatedStatus = await DepartmentSubject.findOneAndUpdate(
      {
        _id: data.departmentSubjectId,
        institutionId: authenticatedInstitutionId,
      },
      {
        $set: {
          status: data.status,
        },
      },
      { new: true, runValidators: true },
    );
  } catch (error) {
    if (error.name === "ValidationError") {
      throw new BadRequestError();
    }
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    if (error.code === 11000) {
      throw new ConflictError();
    }
    throw new ServiceUnavailableError();
  }
  if (!updatedStatus) {
    throw new ResourceUnavailableError();
  }
  return updatedStatus;
};
