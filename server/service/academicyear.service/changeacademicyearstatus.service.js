const AcademicYear = require("../../models/academicyear");
const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const BadRequestError = require("../../errors/badrequest");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const ConflictError = require("../../errors/conflicterror");
exports.changeAcademicYearStatus = async (data, authenticatedInstitutionID) => {
  if (!data || !authenticatedInstitutionID) {
    throw new InvalidRequestError();
  }
  if (!data._id) {
    throw new InvalidRequestError();
  }
  let existingAcademicData;
  try {
    existingAcademicData = await AcademicYear.findById(data._id);
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!existingAcademicData) {
    throw new ResourceUnavailableError();
  }
  if (
    existingAcademicData.institutionId.toString() !== authenticatedInstitutionID
  ) {
    throw new ResourceUnavailableError();
  }
  if (data.status !== "active" && data.status !== "inactive") {
    throw new BadRequestError();
  }
  if (data.status === "active") {
    let isActive;
    try {
      isActive = await AcademicYear.exists({
        _id: { $ne: data._id },
        institutionId: authenticatedInstitutionID,
        status: "active",
      });
    } catch (error) {
      if (error.name === "CastError") {
        throw new InvalidRequestError();
      }
      throw new ServiceUnavailableError();
    }
    if (isActive) {
      throw new ConflictError();
    }
    let updatedData;
    try {
      updatedData = await AcademicYear.findOneAndUpdate(
        { _id: data._id, institutionId: authenticatedInstitutionID },
        { $set: { status: "active" } },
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
    if (!updatedData) {
      throw new ResourceUnavailableError();
    }
    return updatedData;
  }
  if (data.status === "inactive") {
    let updatedData;
    try {
      updatedData = await AcademicYear.findOneAndUpdate(
        { _id: data._id, institutionId: authenticatedInstitutionID },
        { $set: { status: "inactive" } },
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
    if (!updatedData) {
      throw new ResourceUnavailableError();
    }
    return updatedData;
  }
};
