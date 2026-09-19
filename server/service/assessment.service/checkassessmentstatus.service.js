const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const Assessment = require("../../models/assessment");
const BadRequestError = require("../../errors/badrequest");
exports.checkAssessmentAvailability = async (
  authenticatedInstitutionId,
  classId,
  subjectId,
  academicYearId,
  title,
  assessmentDate,
) => {
  if (
    !authenticatedInstitutionId ||
    !classId ||
    !subjectId ||
    !academicYearId ||
    !title ||
    !assessmentDate
  ) {
    throw new InvalidRequestError();
  }
  let normalizedDate = new Date(assessmentDate);
  if (isNaN(normalizedDate.getTime())) {
    throw new BadRequestError();
  }
  normalizedDate.setHours(0, 0, 0, 0);
  let normalizedTitle = title.trim();
  if (normalizedTitle === "") {
    throw new BadRequestError();
  }
  let retrievedAssessment;
  try {
    retrievedAssessment = await Assessment.findOne({
      institutionId: authenticatedInstitutionId,
      classId: classId,
      subjectId: subjectId,
      academicYearId: academicYearId,
      title: normalizedTitle,
      assessmentDate: normalizedDate,
    });
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (retrievedAssessment) {
    return true;
  }
  return false;
};
