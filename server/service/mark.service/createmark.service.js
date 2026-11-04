const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const BadRequestError = require("../../errors/badrequest");
const ConflictError = require("../../errors/conflicterror");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const Institution = require("../../models/institution.model");
const User = require("../../models/user.model");
const StudentEnrollment = require("../../models/studentenrollment");
const TeacherAssignment = require("../../models/teacherassignment");
const Student = require("../../models/student");
const Assessment = require("../../models/assessment");
const Mark = require("../../models/mark");
const Department = require("../../models/department");
exports.createMark = async (
  authenticatedInstitutionId,
  targetStudentId,
  assessmentId,
  marksObtained,
  authenticatedUserId,
  departmentId,
) => {
  if (
    !authenticatedInstitutionId ||
    !targetStudentId ||
    !assessmentId ||
    marksObtained === undefined ||
    marksObtained === null ||
    !authenticatedUserId ||
    !departmentId
  ) {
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
  let retrievedUser;
  try {
    retrievedUser = await User.findOne({
      _id: authenticatedUserId,
      institutionId: authenticatedInstitutionId,
      status: "active",
    });
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedUser) {
    throw new ResourceUnavailableError();
  }
  let retrievedAssessment;
  try {
    retrievedAssessment = await Assessment.findOne({
      _id: assessmentId,
      institutionId: authenticatedInstitutionId,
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
  if (retrievedAssessment.status !== "completed") {
    throw new ResourceUnavailableError();
  }
  let retrievedStudent;
  try {
    retrievedStudent = await Student.findOne({
      _id: targetStudentId,
      institutionId: authenticatedInstitutionId,
      status: "active",
    });
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedStudent) {
    throw new ResourceUnavailableError();
  }
  let retrievedStudentEnrollment;
  try {
    retrievedStudentEnrollment = await StudentEnrollment.findOne({
      institutionId: authenticatedInstitutionId,
      studentId: targetStudentId,
      classId: retrievedAssessment.classId,
      academicYearId: retrievedAssessment.academicYearId,
      status: "active",
    });
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedStudentEnrollment) {
    throw new ResourceUnavailableError();
  }
  if (retrievedUser.role === "hod") {
    let retrievedDepartment;
    try {
      retrievedDepartment = Department.findOne({
        institutionId: authenticatedInstitutionId,
        _id: departmentId,
        hodUserId: authenticatedUserId,
      });
    } catch (error) {
      if (error.name === "CastError") {
        throw new InvalidRequestError();
      }
      throw new ServiceUnavailableError();
    }
    if (!retrievedDepartment) {
      throw new BadRequestError();
    }
  }
  if (retrievedUser.role === "teacher") {
    let retrievedTeacherAssignment;
    try {
      retrievedTeacherAssignment = await TeacherAssignment.findOne({
        institutionId: authenticatedInstitutionId,
        teacherId: authenticatedUserId,
        classId: retrievedAssessment.classId,
        subjectId: retrievedAssessment.subjectId,
        academicYearId: retrievedAssessment.academicYearId,
        status: "active",
      });
    } catch (error) {
      if (error.name === "CastError") {
        throw new InvalidRequestError();
      }
      throw new ServiceUnavailableError();
    }
    if (!retrievedTeacherAssignment) {
      throw new ResourceUnavailableError();
    }
  }
  if (typeof marksObtained !== "number" && typeof marksObtained !== "string") {
    throw new BadRequestError();
  }
  if (String(marksObtained).trim() === "") {
    throw new BadRequestError();
  }
  let validatedMarks = Number(marksObtained);
  if (!Number.isFinite(validatedMarks)) {
    throw new BadRequestError();
  }
  if (validatedMarks < 0 || validatedMarks > retrievedAssessment.maximumMark) {
    throw new BadRequestError();
  }
  let checkExistingRecord;
  try {
    checkExistingRecord = await Mark.findOne({
      institutionId: authenticatedInstitutionId,
      studentId: targetStudentId,
      assessmentId: assessmentId,
    });
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (checkExistingRecord) {
    throw new ConflictError();
  }
  let createdMarkRecord;
  try {
    createdMarkRecord = new Mark({
      institutionId: authenticatedInstitutionId,
      studentId: targetStudentId,
      assessmentId: assessmentId,
      marksObtained: validatedMarks,
      recordedBy: authenticatedUserId,
    });
    await createdMarkRecord.save();
  } catch (error) {
    if (error.name === "ValidationError") {
      throw new BadRequestError();
    }
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    if (error.code === 11000) {
      throw new ConflictError();
    }
    throw new ServiceUnavailableError();
  }
  return createdMarkRecord;
};
