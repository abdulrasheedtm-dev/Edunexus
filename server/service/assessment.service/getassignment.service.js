const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const Institution = require("../../models/institution.model");
const Assessment = require("../../models/assessment");
const BadRequestError = require("../../errors/badrequest");
exports.getAssessment = async (authenticatedInstitutionId, data) => {
  if (!authenticatedInstitutionId) {
    throw new InvalidRequestError();
  }
  let query = { institutionId: authenticatedInstitutionId };
  let page = 1;
  let limit = 20;
  let maxLimit = 100;
  let totalAssessments;
  if (data) {
    if (data.status) {
      if (
        data.status !== "scheduled" &&
        data.status !== "completed" &&
        data.status !== "cancelled"
      ) {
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
  let retrievedAssessment;
  try {
    retrievedAssessment = await Assessment.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("classId", "name")
      .populate("subjectId", "subjectCode name")
      .populate("academicYearId", "label");
    totalAssessments = await Assessment.countDocuments(query);
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  const totalPages = Math.ceil(totalAssessments / limit);
  const assessmentData = retrievedAssessment.map((assessment) => ({
    className: assessment.classId?.name,
    subjectCode: assessment.subjectId?.subjectCode,
    subjectName: assessment.subjectId?.name,
    academicYear: assessment.academicYearId?.label,
    title: assessment.title,
    assessmentType: assessment.assessmentType,
    assessmentDate: assessment.assessmentDate,
    maximumMark: assessment.maximumMark,
    status: assessment.status,
  }));
  let returnData = {
    data: assessmentData,
    pagination: {
      page: page,
      limit: limit,
      total: totalAssessments,
      totalPages: totalPages,
    },
  };
  return returnData;
};
