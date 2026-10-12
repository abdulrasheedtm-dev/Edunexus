const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const BadRequestError = require("../../errors/badrequest");
const ConflictError = require("../../errors/conflicterror");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const Subject = require("../../models/subject");
const AcademicYear = require("../../models/academicyear");
const Class = require("../../models/class");
const DepartmentSubject = require("../../models/departmentsubject");
const TeacherAssignment = require("../../models/teacherassignment");
const User = require("../../models/user.model");
const Institution = require("../../models/institution.model");
exports.createTeacherAssignment = async (data, authenticatedInstitutionId) => {
  if (
    !data ||
    !authenticatedInstitutionId ||
    !data.teacherId ||
    !data.classId ||
    !data.subjectId ||
    !data.academicYearId
  ) {
    throw new InvalidRequestError();
  }
  let institution;
  try {
    institution = await Institution.findById(authenticatedInstitutionId);
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!institution) {
    throw new ResourceUnavailableError();
  }
  if (institution.status !== "active") {
    throw new ResourceUnavailableError();
  }
  let teacher;
  try {
    teacher = await User.findOne({
      _id: data.teacherId,
      institutionId: authenticatedInstitutionId,
    });
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!teacher) {
    throw new ResourceUnavailableError();
  }
  if (teacher.role !== "teacher" || teacher.status !== "active") {
    throw new ResourceUnavailableError();
  }
  let classData;
  try {
    classData = await Class.findOne({
      _id: data.classId,
      institutionId: authenticatedInstitutionId,
    });
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!classData) {
    throw new ResourceUnavailableError();
  }
  if (classData.status !== "active") {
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
  if (data.academicYearId.toString() !== classData.academicYearId.toString()) {
    throw new BadRequestError();
  }
  let subject;
  try {
    subject = await Subject.findOne({
      _id: data.subjectId,
      institutionId: authenticatedInstitutionId,
    });
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!subject) {
    throw new ResourceUnavailableError();
  }
  if (subject.status !== "active") {
    throw new ResourceUnavailableError();
  }
  let departmentsubject;
  try {
    departmentsubject = await DepartmentSubject.findOne({
      institutionId: authenticatedInstitutionId,
      departmentId: classData.departmentId,
      subjectId: data.subjectId,
    });
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!departmentsubject) {
    throw new ResourceUnavailableError();
  }
  if (departmentsubject.status !== "active") {
    throw new ResourceUnavailableError();
  }
  let existingData;
  try {
    existingData = await TeacherAssignment.findOne({
      institutionId: authenticatedInstitutionId,
      teacherId: data.teacherId,
      classId: data.classId,
      subjectId: data.subjectId,
      academicYearId: data.academicYearId,
      status: "active",
    });
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (existingData) {
    throw new ConflictError();
  }
  let savedTeacherAssignment;
  try {
    savedTeacherAssignment = new TeacherAssignment({
      institutionId: authenticatedInstitutionId,
      teacherId: data.teacherId,
      classId: data.classId,
      subjectId: data.subjectId,
      academicYearId: data.academicYearId,
      status: "active",
    });
    await savedTeacherAssignment.save();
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
  return savedTeacherAssignment;
};
