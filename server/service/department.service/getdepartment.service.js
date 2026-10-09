const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const Department = require("../../models/department");
const BadRequestError = require("../../errors/badrequest");
exports.getDepartment = async (authenticatedInstitutionId, data) => {
  if (!authenticatedInstitutionId || !data) {
    throw new InvalidRequestError();
  }
  let query = { institutionId: authenticatedInstitutionId };
  let page = 1;
  let limit = 20;
  let maxLimit = 100;
  let totalDepartments;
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
  let retrievedDepartments;
  try {
    retrievedDepartments = await Department.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("hodUserId", "name");
    totalDepartments = await Department.countDocuments(query);
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  const totalPages = Math.ceil(totalDepartments / limit);
  const departmentData = retrievedDepartments.map((departments) => ({
    departmentCode: departments.departmentCode,
    name: departments.name,
    status: departments.status,
    hodName: departments.hodUserId?.name ?? "not assigned",
  }));
  let returnData = {
    data: departmentData,
    pagination: {
      page: page,
      limit: limit,
      total: totalDepartments,
      totalPages: totalPages,
    },
  };
  return returnData;
};
