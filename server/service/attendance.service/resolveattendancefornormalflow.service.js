const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const Class = require("../../models/class");
const Subject = require("../../models/subject");
const AcademicYear = require("../../models/academicyear");
exports.resolvedAttendanceContext = async (
  authenticatedInstitutionId,
  className,
  subjectCode,
  academicYear,
) => {
  if (
    !authenticatedInstitutionId ||
    !className ||
    !subjectCode ||
    !academicYear
  ) {
    throw new InvalidRequestError();
  }
  let retrievedSubject;
  try {
    retrievedSubject = await Subject.findOne({
      institutionId: authenticatedInstitutionId,
      subjectCode: subjectCode,
    });
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedSubject) {
    throw new ResourceUnavailableError();
  }
  let retrievedAcademicYear;
  try {
    retrievedAcademicYear = await AcademicYear.findOne({
      institutionId: authenticatedInstitutionId,
      label: academicYear,
    });
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedAcademicYear) {
    throw new ResourceUnavailableError();
  }
  let retrievedClass;
  try {
    retrievedClass = await Class.findOne({
      institutionId: authenticatedInstitutionId,
      name: className,
      academicYearId: retrievedAcademicYear._id,
    });
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedClass) {
    throw new ResourceUnavailableError();
  }
  const ids = {
    classId: retrievedClass._id.toString(),
    subjectId: retrievedSubject._id.toString(),
    academicYearId: retrievedAcademicYear._id.toString(),
  };
  return ids;
};
