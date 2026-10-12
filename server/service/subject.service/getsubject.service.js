const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const Subject = require("../../models/subject");
const BadRequestError = require("../../errors/badrequest");
exports.getSubject = async (authenticatedInstitutionId, data) => {
  if (!authenticatedInstitutionId) {
    throw new InvalidRequestError();
  }
  let query = { institutionId: authenticatedInstitutionId };
  let page = 1;
  let limit = 20;
  let maxLimit = 100;
  let totalSubjects;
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
  let retrievedSubjectData;
  try {
    retrievedSubjectData = await Subject.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
    totalSubjects = await Subject.countDocuments(query);
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  const totalPages = Math.ceil(totalSubjects / limit);
  const subjectData = retrievedSubjectData.map((subjects) => ({
    name: subjects.name,
    subjectCode: subjects.subjectCode,
    status: subjects.status,
  }));
  let returnData = {
    data: subjectData,
    pagination: {
      page: page,
      limit: limit,
      total: totalSubjects,
      totalPages: totalPages,
    },
  };
  return returnData;
};
