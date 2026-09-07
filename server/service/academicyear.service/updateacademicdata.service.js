const AcademicYear = require("../../models/academicyear");
const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const BadRequestError = require("../../errors/badrequest");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const ConflictError = require("../../errors/conflicterror");
exports.updateAcademicYear = async (data, authenticatedInstitutionID) => {
  if (!data || !authenticatedInstitutionID) {
    throw new InvalidRequestError();
  }
  if (!data._id) {
    throw new InvalidRequestError();
  }
  let allowedFields = ["label", "startDate", "endDate"];
  let fieldsToUpdate = {};
  allowedFields.forEach((fields) => {
    if (data[fields] != undefined) {
      fieldsToUpdate[fields] = data[fields];
    }
  });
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
  if (Object.keys(fieldsToUpdate).length === 0) {
    throw new InvalidRequestError();
  }
  let newStartDate;
  if (data.startDate === undefined) {
    newStartDate = existingAcademicData.startDate;
  } else {
    newStartDate = data.startDate;
  }
  let newEndDate;
  if (data.endDate === undefined) {
    newEndDate = existingAcademicData.endDate;
  } else {
    newEndDate = data.endDate;
  }
  if (newEndDate <= newStartDate) {
    throw new BadRequestError();
  }
  let isAcademicOverLap;
  try {
    isAcademicOverLap = await AcademicYear.exists({
      _id: { $ne: data._id },
      institutionId: authenticatedInstitutionID,
      $expr: {
        $and: [
          { $lte: ["$startDate", newEndDate] },
          { $gte: ["$endDate", newStartDate] },
        ],
      },
    });
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (isAcademicOverLap) {
    throw new ConflictError();
  }
  let updatedData;
  try {
    updatedData = await AcademicYear.findOneAndUpdate(
      { _id: data._id, institutionId: authenticatedInstitutionID },
      {
        $set: fieldsToUpdate,
      },
      { new: true, runValidators: true },
    );
  } catch (error) {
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
};
