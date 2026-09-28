const AcademicYear = require("../../models/academicyear");
const Institution = require("../../models/institution.model");
const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const BadRequestError = require("../../errors/badrequest");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const ConflictError = require("../../errors/conflicterror");
exports.createAcademicYear = async (data, authenticatedInstitutionId) => {
  if (!data || !authenticatedInstitutionId) {
    throw new InvalidRequestError();
  }
  let retrievedInstitute;
  try {
    retrievedInstitute = await Institution.findById(authenticatedInstitutionId);
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedInstitute) {
    throw new ResourceUnavailableError();
  }
  if (data.endDate <= data.startDate) {
    throw new BadRequestError();
  }
  let retrievedAcademicData;
  let retrievedAcademicStatus;
  try {
    retrievedAcademicStatus = await AcademicYear.exists({
      institutionId: authenticatedInstitutionId,
      status: "active",
    });
  } catch {
    throw new ServiceUnavailableError();
  }
  if (retrievedAcademicStatus) {
    throw new ConflictError();
  }
  try {
    retrievedAcademicData = await AcademicYear.exists({
      institutionId: authenticatedInstitutionId,
      $expr: {
        $and: [
          {
            $lte: ["$startDate", data.endDate],
          },
          { $gte: ["$endDate", data.startDate] },
        ],
      },
    });
  } catch {
    throw new ServiceUnavailableError();
  }
  if (retrievedAcademicData) {
    throw new ConflictError();
  }
  let createdAcademicYear;
  try {
    createdAcademicYear = await new AcademicYear({
      institutionId: authenticatedInstitutionId,
      label: data.label,
      startDate: data.startDate,
      endDate: data.endDate,
      status: "active",
    });

    await createdAcademicYear.save();
  } catch (error) {
    if (error.name === "ValidationError") {
      throw new BadRequestError();
    }
    if (error.code === 11000) {
      throw new ConflictError();
    }
    throw new ServiceUnavailableError();
  }
  return createdAcademicYear;
};
