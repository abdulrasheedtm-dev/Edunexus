const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const BadRequestError = require("../../errors/badrequest");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const ConflictError = require("../../errors/conflicterror");
const StudentEnrollment = require("../../models/studentenrollment");
const Class = require("../../models/class");
const AcademicYear = require("../../models/academicyear");
const Student = require("../../models/student");
const Institution = require("../../models/institution.model");
exports.createStudentEnrollment = async (data, authenticatedInstitutionId) => {
  if (
    !data ||
    !authenticatedInstitutionId ||
    !data.studentId ||
    !data.classId ||
    !data.academicYearId
  ) {
    throw new InvalidRequestError();
  }
  let institute;
  try {
    institute = await Institution.findById(authenticatedInstitutionId);
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!institute) {
    throw new ResourceUnavailableError();
  }
  if (institute.status !== "active") {
    throw new ResourceUnavailableError();
  }
  let student;
  try {
    student = await Student.findOne({
      _id: data.studentId,
      institutionId: authenticatedInstitutionId,
    });
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!student) {
    throw new ResourceUnavailableError();
  }
  if (student.status !== "active") {
    throw new ResourceUnavailableError();
  }
  let studentClass;
  try {
    studentClass = await Class.findOne({
      _id: data.classId,
      institutionId: authenticatedInstitutionId,
    });
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!studentClass) {
    throw new ResourceUnavailableError();
  }
  if (studentClass.status !== "active") {
    throw new ResourceUnavailableError();
  }
  let academicYear;
  try {
    academicYear = await AcademicYear.findOne({
      _id: data.academicYearId,
      institutionId: authenticatedInstitutionId,
    });
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!academicYear) {
    throw new ResourceUnavailableError();
  }
  if (academicYear.status !== "active") {
    throw new ResourceUnavailableError();
  }
  if (studentClass.academicYearId.toString() !== academicYear._id.toString()) {
    throw new BadRequestError();
  }
  let isExist;
  try {
    isExist = await StudentEnrollment.exists({
      institutionId: authenticatedInstitutionId,
      studentId: data.studentId,
      academicYearId: data.academicYearId,
      status: "active",
    });
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (isExist) {
    throw new ConflictError();
  }
  let savedEnrollment;
  try {
    savedEnrollment = new StudentEnrollment({
      institutionId: authenticatedInstitutionId,
      studentId: data.studentId,
      classId: data.classId,
      academicYearId: data.academicYearId,
      status: "active",
    });
    await savedEnrollment.save();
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
  return savedEnrollment;
};
