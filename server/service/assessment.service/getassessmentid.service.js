const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const Assessment = require("../../models/assessment");
exports.getAssessmentId = async (
  authenticatedInstitutionId,
  classId,
  subjectId,
  academicId,
  title,
  assessmentdate,
) => {
  if (
    !authenticatedInstitutionId ||
    !classId ||
    !subjectId ||
    !academicId ||
    !title ||
    !assessmentdate
  ) {
    throw new InvalidRequestError();
  }
  let retrievedAssessment;
  try {
    retrievedAssessment = await Assessment.findOne({
      institutionId: authenticatedInstitutionId,
      classId: classId,
      subjectId: subjectId,
      academicYearId: academicId,
      title: title,
      assessmentDate: assessmentdate,
    }).select("_id");
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedAssessment) {
    throw new ResourceUnavailableError();
  }
  const assessmentId = retrievedAssessment._id.toString();
  return assessmentId;
};
