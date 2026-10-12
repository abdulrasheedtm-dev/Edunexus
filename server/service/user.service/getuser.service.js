const User = require("../../models/user.model");
const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
exports.getUser = async (authenticatedInstitutionId, data) => {
  if (!authenticatedInstitutionId) {
    throw new InvalidRequestError();
  }
  let page = 1;
  let limit = 20;
  let maxLimit = 100;
  let totalUsers;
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
  let retrievedUser;
  try {
    retrievedUser = await User.find({
      institutionId: authenticatedInstitutionId,
    })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
    totalUsers = await User.countDocuments({
      institutionId: authenticatedInstitutionId,
    });
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  const retrievedUsers = retrievedUser.map((users) => ({
    institutionalId: users.institutionalId,
    name: users.name,
    email: users.email,
    role: users.role,
    status: users.status,
  }));
  const totalPages = Math.ceil(totalUsers / limit);
  let returnData = {
    data: retrievedUsers,
    pagination: {
      page: page,
      limit: limit,
      total: totalUsers,
      totalPages: totalPages,
    },
  };
  return returnData;
};
