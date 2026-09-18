const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const BadRequestError = require("../../errors/badrequest");
const ConflictError = require("../../errors/conflicterror");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const Institution = require("../../models/institution.model");
const User = require("../../models/user.model");
const Class = require("../../models/class");
const Student = require("../../models/student");
const Subject = require("../../models/subject");
const AcademicYear = require("../../models/academicyear");
const Attendance = require("../../models/attendance");
const StudentEnrollment = require("../../models/studentenrollment");
const DepartmentSubject = require("../../models/departmentsubject");
const TeacherAssignment = require("../../models/teacherassignment");
exports.createAttendance = async (
  authenticatedInstitutionId,
  targetStudentId,
  data,
  authenticatedUserId,
) => {
  if (
    !authenticatedInstitutionId ||
    !targetStudentId ||
    !data ||
    !data.classId ||
    !data.subjectId ||
    !data.academicYearId ||
    !data.attendanceDate ||
    !data.status ||
    !authenticatedUserId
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
      institutionId: authenticatedInstitutionId,
      _id: authenticatedUserId,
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
  let retrievedStudent;
  try {
    retrievedStudent = await Student.findOne({
      _id: targetStudentId,
      institutionId: authenticatedInstitutionId,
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
  if (retrievedStudent.status !== "active") {
    throw new ResourceUnavailableError();
  }
  let retrievedStudentEnrollment;
  try {
    retrievedStudentEnrollment = await StudentEnrollment.findOne({
      institutionId: authenticatedInstitutionId,
      studentId: targetStudentId,
      academicYearId: data.academicYearId,
      classId: data.classId,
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
  let retrievedClass;
  try {
    retrievedClass = await Class.findOne({
      institutionId: authenticatedInstitutionId,
      _id: data.classId,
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
  if (retrievedClass.status !== "active") {
    throw new ResourceUnavailableError();
  }
  if (retrievedClass.academicYearId.toString() !== data.academicYearId) {
    throw new ResourceUnavailableError();
  }
  let retrievedAcademicYear;
  try {
    retrievedAcademicYear = await AcademicYear.findOne({
      institutionId: authenticatedInstitutionId,
      _id: data.academicYearId,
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
  if (retrievedAcademicYear.status !== "active") {
    throw new ResourceUnavailableError();
  }
  let retrievedSubject;
  try {
    retrievedSubject = await Subject.findOne({
      institutionId: authenticatedInstitutionId,
      _id: data.subjectId,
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
  if (retrievedSubject.status !== "active") {
    throw new ResourceUnavailableError();
  }
  let retrievedDepartmentSubject;
  try {
    retrievedDepartmentSubject = await DepartmentSubject.findOne({
      departmentId: retrievedClass.departmentId,
      institutionId: authenticatedInstitutionId,
      subjectId: data.subjectId,
    });
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedDepartmentSubject) {
    throw new ResourceUnavailableError();
  }
  if (retrievedDepartmentSubject.status !== "active") {
    throw new ResourceUnavailableError();
  }
  let retrievedTeacherAssignment;
  try {
    retrievedTeacherAssignment = await TeacherAssignment.findOne({
      institutionId: authenticatedInstitutionId,
      classId: data.classId,
      subjectId: data.subjectId,
      academicYearId: data.academicYearId,
      status: "active",
      teacherId: authenticatedUserId,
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
  let checkExistingRecord;
  try {
    checkExistingRecord = await Attendance.findOne({
      institutionId: authenticatedInstitutionId,
      studentId: targetStudentId,
      classId: data.classId,
      subjectId: data.subjectId,
      academicYearId: data.academicYearId,
      attendanceDate: data.attendanceDate,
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
  let createdAttendanceRecord;
  try {
    createdAttendanceRecord = new Attendance({
      institutionId: authenticatedInstitutionId,
      studentId: targetStudentId,
      classId: data.classId,
      subjectId: data.subjectId,
      academicYearId: data.academicYearId,
      attendanceDate: data.attendanceDate,
      markedBy: authenticatedUserId,
      status: data.status,
    });
    await createdAttendanceRecord.save();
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
  return createdAttendanceRecord;
};
