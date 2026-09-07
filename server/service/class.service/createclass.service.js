const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const BadRequestError = require("../../errors/badrequest");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const ConflictError = require("../../errors/conflicterror");
const Class = require("../../models/class");
const Institution = require("../../models/institution.model");
const Department = require("../../models/department");
const AcademicYear = require("../../models/academicyear");
exports.createClass = async (data, authenticatedInstitutionId) => {
  if (
    !data ||
    !authenticatedInstitutionId ||
    !data.departmentId ||
    !data.academicYearId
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
  let departmentId;
  try {
    departmentId = await Department.findById(data.departmentId);
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!departmentId) {
    throw new ResourceUnavailableError();
  }
  if (departmentId.institutionId.toString() !== authenticatedInstitutionId) {
    throw new ResourceUnavailableError();
  }
  if (departmentId.status !== "active") {
    throw new ResourceUnavailableError();
  }
  let academicYearId;
  try {
    academicYearId = await AcademicYear.findById(data.academicYearId);
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!academicYearId) {
    throw new ResourceUnavailableError();
  }
  if (academicYearId.institutionId.toString() !== authenticatedInstitutionId) {
    throw new ResourceUnavailableError();
  }
  if (academicYearId.status !== "active") {
    throw new ResourceUnavailableError();
  }
  let createdClass;
  try {
    createdClass = new Class({
      institutionId: authenticatedInstitutionId,
      departmentId: data.departmentId,
      academicYearId: data.academicYearId,
      classCode: data.classCode,
      name: data.name,
      status: "active",
    });
    await createdClass.save();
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
  return createdClass;
};
