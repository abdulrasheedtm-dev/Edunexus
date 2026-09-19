const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const BadRequestError = require("../../errors/badrequest");
const ConflictError = require("../../errors/conflicterror");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const Institution = require("../../models/institution.model");
const Assessment = require("../../models/assessment");
exports.changeAssessmentStatus = async (
  authenticatedInstitutionId,
  assessmentId,
  data,
) => {
  if (!authenticatedInstitutionId || !assessmentId || !data || !data.status) {
    throw new InvalidRequestError();
  }
  let retrievedInstitution;
  try {
    retrievedInstitution = await Institution.findById(
      authenticatedInstitutionId,
    );
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedInstitution) {
    throw new ResourceUnavailableError();
  }
  if (retrievedInstitution.status !== "active") {
    throw new ResourceUnavailableError();
  }
  let retrievedAssessment;
  try {
    retrievedAssessment = await Assessment.findOne({
      institutionId: authenticatedInstitutionId,
      _id: assessmentId,
    });
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedAssessment) {
    throw new ResourceUnavailableError();
  }
  if (
    data.status !== "scheduled" &&
    data.status !== "completed" &&
    data.status !== "cancelled"
  ) {
    throw new BadRequestError();
  }
  if (retrievedAssessment.status === "scheduled") {
    if (data.status === "completed" || data.status === "cancelled") {
      let updatedAssessment;
      try {
        updatedAssessment = await Assessment.findOneAndUpdate(
          {
            institutionId: authenticatedInstitutionId,
            _id: assessmentId,
            status: "scheduled",
          },
          {
            $set: {
              status: data.status,
            },
          },
          { new: true, runValidators: true },
        );
      } catch (error) {
        if (error.name === "CastError") {
          throw new InvalidRequestError();
        }
        if (error.code === 11000) {
          throw new ConflictError();
        }
        if (error.name === "ValidationError") {
          throw new BadRequestError();
        }
        throw new ServiceUnavailableError();
      }
      if (!updatedAssessment) {
        throw new ConflictError();
      }
      return updatedAssessment;
    }
  }
  throw new BadRequestError();
};
