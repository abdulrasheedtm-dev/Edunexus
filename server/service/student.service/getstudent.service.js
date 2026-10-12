const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const Student = require("../../models/student");
const BadRequestError = require("../../errors/badrequest");
exports.getStudent = async (authenticatedInstitutionId, data) => {
  if (!authenticatedInstitutionId) {
    throw new InvalidRequestError();
  }
  let query = { institutionId: authenticatedInstitutionId };
  let page = 1;
  let limit = 20;
  let maxLimit = 100;
  let totalStudents;
  if (data) {
    if (data.status) {
      if (data.status !== "active" && data.status !== "inactive") {
        throw new BadRequestError();
      }
      query.status = data.status;
    }
    if (data.page !== undefined) {
      if (!Number.isInteger(data.page) || data.page <= 0) {
        throw new BadRequestError();
      }
      page = data.page;
    }
    if (data.limit !== undefined) {
      if (!Number.isInteger(data.limit) || data.limit <= 0) {
        throw new BadRequestError();
      }
      if (data.limit > maxLimit) {
        throw new BadRequestError();
      }
      limit = data.limit;
    }
  }
  const skip = (page - 1) * limit;
  let retrievedStudent;
  try {
    retrievedStudent = await Student.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
    totalStudents = await Student.countDocuments(query);
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  const totalPages = Math.ceil(totalStudents / limit);
  const studentsData = retrievedStudent.map((students) => ({
    institutionalId: students.institutionalId,
    name: students.name,
    dateOfBirth: students.dateOfBirth,
    contactInformation: students.contactInformation,
    status: students.status,
  }));
  let returnData = {
    data: studentsData,
    pagination: {
      page: page,
      limit: limit,
      total: totalStudents,
      totalPages: totalPages,
    },
  };
  return returnData;
};
