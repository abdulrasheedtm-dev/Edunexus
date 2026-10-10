const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const BadRequestError = require("../../errors/badrequest");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const ConflictError = require("../../errors/conflicterror");
const Institution = require("../../models/institution.model");
const Department = require("../../models/department");
const Subject = require("../../models/subject");
const DepartmentSubject = require("../../models/departmentsubject");
exports.createDepartmentSubject = async (data, authenticatedInstitutionId) => {
  if (
    !data ||
    !authenticatedInstitutionId ||
    !data.departmentId ||
    !data.subjectId
  ) {
    throw new InvalidRequestError();
  }
  let instituteId;
  try {
    instituteId = await Institution.findById(authenticatedInstitutionId);
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!instituteId) {
    throw new ResourceUnavailableError();
  }
  if (instituteId.status !== "active") {
    throw new ResourceUnavailableError();
  }
  let departmentId;
  try {
    departmentId = await Department.findOne({
      _id: data.departmentId,
      institutionId: authenticatedInstitutionId,
    });
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!departmentId) {
    throw new ResourceUnavailableError();
  }
  if (departmentId.status !== "active") {
    throw new ResourceUnavailableError();
  }
  let subjectId;
  try {
    subjectId = await Subject.findOne({
      _id: data.subjectId,
      institutionId: authenticatedInstitutionId,
    });
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!subjectId) {
    throw new ResourceUnavailableError();
  }
  if (subjectId.status !== "active") {
    throw new ResourceUnavailableError();
  }
  let createdDepartmentSubject;
  try {
    createdDepartmentSubject = new DepartmentSubject({
      institutionId: authenticatedInstitutionId,
      departmentId: data.departmentId,
      subjectId: data.subjectId,
      status: "active",
    });
    await createdDepartmentSubject.save();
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
  return createdDepartmentSubject;
};
