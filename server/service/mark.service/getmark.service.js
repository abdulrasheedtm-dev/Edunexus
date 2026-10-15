const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
const Institution = require("../../models/institution.model");
const User = require("../../models/user.model");
const Mark = require("../../models/mark");
const BadRequestError = require("../../errors/badrequest");
exports.getMark = async (
  authenticatedInstitutionId,
  authenticatedUserId,
  data,
) => {
  if (!authenticatedInstitutionId || !authenticatedUserId) {
    throw new InvalidRequestError();
  }
  let page = 1;
  let limit = 20;
  let maxLimit = 100;
  let totalMarks;
  if (data) {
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
  let retrievedMark;
  try {
    retrievedMark = await Mark.find({
      institutionId: authenticatedInstitutionId,
    })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate("studentId", "name")
      .populate(
        "assessmentId",
        "title assessmentType assessmentDate maximumMark",
      )
      .populate("recordedBy", "name");
    totalMarks = await Mark.countDocuments({
      institutionId: authenticatedInstitutionId,
    });
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  const totalPages = Math.ceil(totalMarks / limit);
  const retrievedMarks = retrievedMark.map((marks) => ({
    name: marks.studentId?.name,
    assessmentTitle: marks.assessmentId?.title,
    assessmentType: marks.assessmentId?.assessmentType,
    maximumMark: marks.assessmentId?.maximumMark,
    marksObtained: marks.marksObtained,
    assessmentDate: marks.assessmentId?.assessmentDate,
    recordedBy: marks.recordedBy?.name,
  }));
  let returnData = {
    data: retrievedMarks,
    pagination: {
      page: page,
      limit: limit,
      total: totalMarks,
      totalPages: totalPages,
    },
  };
  return returnData;
};
