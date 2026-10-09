const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const Class = require("../../models/class");
const BadRequestError = require("../../errors/badrequest");
exports.getClass = async (authenticatedInstitutionId, data) => {
  if (!authenticatedInstitutionId) {
    throw new InvalidRequestError();
  }
  let page = 1;
  let limit = 20;
  let maxLimit = 100;
  let query = { institutionId: authenticatedInstitutionId };
  if (data) {
    if (data.status) {
      if (data.status !== "active" && data.status !== "inactive") {
        throw new InvalidRequestError();
      }
      query.status = data.status;
    }
    if (data.academicYearId) {
      query.academicYearId = data.academicYearId;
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
  let retrievedClasses;
  let totalClasses;
  try {
    retrievedClasses = await Class.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("departmentId", "name")
      .populate("academicYearId", "label");
    totalClasses = await Class.countDocuments(query);
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  const totalPages = Math.ceil(totalClasses / limit);
  const classData = retrievedClasses.map((classes) => ({
    classCode: classes.classCode,
    name: classes.name,
    status: classes.status,
    departmentName: classes.departmentId?.name,
    academicYearLabel: classes.academicYearId?.label,
  }));
  let returnData = {
    data: classData,
    pagination: {
      page: page,
      limit: limit,
      total: totalClasses,
      totalPages: totalPages,
    },
  };
  return returnData;
};
