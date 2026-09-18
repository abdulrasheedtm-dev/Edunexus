const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const BadRequestError = require("../../errors/badrequest");
const ConflictError = require("../../errors/conflicterror");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const Teacher = require("../../models/teacher");
exports.updateTeacher = async (
  authenticatedInstitutionId,
  authenticatedUserId,
  data,
) => {
  if (!authenticatedInstitutionId || !authenticatedUserId || !data) {
    throw new InvalidRequestError();
  }
  let allowedFields = [
    "name",
    "dateOfBirth",
    "contactInformation",
    "qualification",
    "specialization",
    "joiningDate",
  ];
  let fieldsToUpdate = {};
  allowedFields.forEach((fields) => {
    if (data[fields] !== undefined) {
      fieldsToUpdate[fields] = data[fields];
    }
  });
  if (Object.keys(fieldsToUpdate).length === 0) {
    throw new InvalidRequestError();
  }
  let retrievedTeacher;
  try {
    retrievedTeacher = await Teacher.findOne({
      institutionId: authenticatedInstitutionId,
      userId: authenticatedUserId,
    });
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedTeacher) {
    throw new ResourceUnavailableError();
  }
  let updatedTeacher;
  try {
    updatedTeacher = await Teacher.findOneAndUpdate(
      {
        institutionId: authenticatedInstitutionId,
        userId: authenticatedUserId,
      },
      {
        $set: fieldsToUpdate,
      },
      { new: true, runValidators: true },
    );
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    if (error.name === "ValidationError") {
      throw new BadRequestError();
    }
    if (error.code === 11000) {
      throw new ConflictError();
    }
    throw new ServiceUnavailableError();
  }
  if (!updatedTeacher) {
    throw new ResourceUnavailableError();
  }
  return updatedTeacher;
};
