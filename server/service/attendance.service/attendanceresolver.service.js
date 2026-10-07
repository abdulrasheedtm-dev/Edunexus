const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const Class = require("../../models/class");
const Subject = require("../../models/subject");
const AcademicYear = require("../../models/academicyear");
const Student = require("../../models/student");
exports.resolvedAttendanceContext = async (
  authenticatedInstitutionId,
  className,
  subjectCode,
  academicYear,
  institutionalId,
) => {
  if (
    !authenticatedInstitutionId ||
    !className ||
    !subjectCode ||
    !academicYear ||
    !institutionalId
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
  let retrievedStudent;
  try {
    retrievedStudent = await Student.findOne({
      institutionId: authenticatedInstitutionId,
      institutionalId: institutionalId,
    }).select("_id");
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedStudent) {
    throw new ResourceUnavailableError();
  }
  const ids = {
    classId: retrievedClass._id.toString(),
    subjectId: retrievedSubject._id.toString(),
    academicYearId: retrievedAcademicYear._id.toString(),
    studentId: retrievedStudent._id.toString(),
  };
  return ids;
};
