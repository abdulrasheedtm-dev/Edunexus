const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const Attendance = require("../../models/attendance");
const User = require("../../models/user.model");
const Institution = require("../../models/institution.model");
const Class = require("../../models/class");
const Subject = require("../../models/subject");
const AcademicYear = require("../../models/academicyear");
const StudentEnrollment = require("../../models/studentenrollment");
const DepartmentSubject = require("../../models/departmentsubject");
exports.getAttendance = async (
  authenticatedInstitutionId,
  authenticatedUserId,
  classId,
  subjectId,
  academicYearId,
  attendanceDate,
) => {
  if (
    !authenticatedInstitutionId ||
    !authenticatedUserId ||
    !classId ||
    !subjectId ||
    !academicYearId ||
    !attendanceDate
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
  let retrievedClass;
  try {
    retrievedClass = await Class.findOne({
      institutionId: authenticatedInstitutionId,
      _id: classId,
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
  if (retrievedClass.academicYearId.toString() !== academicYearId) {
    throw new ResourceUnavailableError();
  }
  let retrievedAcademicYear;
  try {
    retrievedAcademicYear = await AcademicYear.findOne({
      institutionId: authenticatedInstitutionId,
      _id: academicYearId,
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
      _id: subjectId,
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
      subjectId: subjectId,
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
  let retrievedStudentEnrollment;
  try {
    retrievedStudentEnrollment = await StudentEnrollment.find({
      institutionId: authenticatedInstitutionId,
      academicYearId: academicYearId,
      classId: classId,
      status: "active",
    }).populate("studentId", "institutionalId name _id");
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  let checkExistingRecord;
  try {
    checkExistingRecord = await Attendance.find({
      institutionId: authenticatedInstitutionId,
      classId: classId,
      subjectId: subjectId,
      academicYearId: academicYearId,
      attendanceDate: attendanceDate,
    });
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  const transformedAttendance = new Map(
    checkExistingRecord.map((records) => [
      records.studentId.toString(),
      records.status,
    ]),
  );
  const studentAttendance = retrievedStudentEnrollment.map((records) => {
    if (transformedAttendance.has(records.studentId._id.toString())) {
      const studentCurrentState = {
        studentId: records.studentId?.institutionalId.toString(),
        name: records.studentId?.name,
        currentStatus: transformedAttendance.get(
          records.studentId._id.toString(),
        ),
      };
      return studentCurrentState;
    }
    const studentCurrentState = {
      studentId: records.studentId?.institutionalId.toString(),
      name: records.studentId?.name,
      currentStatus: "not marked",
    };
    return studentCurrentState;
  });
  return studentAttendance;
};
