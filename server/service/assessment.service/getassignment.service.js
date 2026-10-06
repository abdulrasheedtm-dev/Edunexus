const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const Institution = require("../../models/institution.model");
const Assessment = require("../../models/assessment");
exports.getAssessment = async (authenticatedInstitutionId) => {
  if (!authenticatedInstitutionId) {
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
    retrievedAssessment = await Assessment.find({
      institutionId: authenticatedInstitutionId,
    })
      .populate("classId", "name")
      .populate("subjectId", "subjectCode name")
      .populate("academicYearId", "label");
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  const assessmentData = retrievedAssessment.map((assessment) => ({
    className: assessment.classId.name,
    subjectCode: assessment.subjectId.subjectCode,
    subjectName: assessment.subjectId.name,
    academicYear: assessment.academicYearId.label,
    title: assessment.title,
    assessmentType: assessment.assessmentType,
    assessmentDate: assessment.assessmentDate,
    maximumMark: assessment.maximumMark,
    status: assessment.status,
  }));
  return assessmentData;
};
