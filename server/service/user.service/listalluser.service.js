const User = require("../../models/user.model");
const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const BadRequestError = require("../../errors/badrequest");
exports.listUsers = async (authenticatedInstitutionId, data) => {
  if (!authenticatedInstitutionId) {
    throw new InvalidRequestError();
  }
  let page = 1;
  let limit = 10;
  let maxLimit = 100;
  let skip;
  let query = { institutionId: authenticatedInstitutionId };
  if (data) {
    if (data.role) {
      if (
        data.role !== "owner" &&
        data.role !== "principal" &&
        data.role !== "admin" &&
        data.role !== "accountant" &&
        data.role !== "hod" &&
        data.role !== "teacher"
      ) {
        throw new BadRequestError();
      }
      query.role = data.role;
    }
    if (data.status) {
      if (data.status !== "active" && data.status !== "inactive") {
        throw new BadRequestError();
      }
      query.status = data.status;
    }
    if (data.page) {
      if (!Number.isInteger(data.page) || data.page <= 0) {
        throw new BadRequestError();
      }
      page = data.page;
    }
    if (data.limit) {
      if (!Number.isInteger(data.limit) || data.limit <= 0) {
        throw new BadRequestError();
      }
      if (data.limit > maxLimit) {
        throw new BadRequestError();
      }
      limit = data.limit;
    }
  }
  skip = (page - 1) * limit;
  let retrievedUsers;
  let totalNumberOfUsers;
  try {
    retrievedUsers = await User.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
    totalNumberOfUsers = await User.countDocuments(query);
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  let totalPages = Math.ceil(totalNumberOfUsers / limit);
  const userData = retrievedUsers.map((v) => {
    const user = {
      institutionalId: v.institutionalId,
      name: v.name,
      email: v.email,
      role: v.role,
      status: v.status,
    };
    return user;
  });
  const completeData = {
    data: userData,
    pagination: {
      page: page,
      limit: limit,
      total: totalNumberOfUsers,
      totalPages: totalPages,
    },
  };
  return completeData;
};
