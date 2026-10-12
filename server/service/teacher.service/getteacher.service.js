const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const Teacher = require("../../models/teacher");
const BadRequestError = require("../../errors/badrequest");
exports.getTeacher = async (authenticatedInstitutionId, data) => {
  if (!authenticatedInstitutionId) {
    throw new InvalidRequestError();
  }
  let query = { institutionId: authenticatedInstitutionId };
  let page = 1;
  let limit = 20;
  let maxLimit = 100;
  let totalTeachers;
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
  let retrievedTeacher;
  try {
    retrievedTeacher = await Teacher.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("userId", "name institutionalId");
    totalTeachers = await Teacher.countDocuments(query);
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  const totalPages = Math.ceil(totalTeachers / limit);
  const teachersData = retrievedTeacher.map((teachers) => ({
    name: teachers.userId?.name,
    institutionalId: teachers.userId?.institutionalId,
    dateOfBirth: teachers.dateOfBirth,
    contactInformation: teachers.contactInformation,
    qualification: teachers.qualification,
    specialization: teachers.specialization,
    joiningDate: teachers.joiningDate,
    status: teachers.status,
  }));
  let returnData = {
    data: teachersData,
    pagination: {
      page: page,
      limit: limit,
      total: totalStudents,
      totalPages: totalPages,
    },
  };
  return returnData;
};
