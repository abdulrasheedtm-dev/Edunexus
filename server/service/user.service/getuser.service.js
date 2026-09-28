const User = require("../../models/user.model");
const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
exports.getUser = async (authenticatedInstitutionId, userId) => {
  if (!authenticatedInstitutionId || !userId) {
    throw new InvalidRequestError();
  }
  let retrievedUser;
  try {
    retrievedUser = await User.findOne({
      institutionId: authenticatedInstitutionId,
      _id: userId,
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
  const returnData = {
    institutionalId: retrievedUser.institutionalId,
    name: retrievedUser.name,
    email: retrievedUser.email,
    role: retrievedUser.role,
    status: retrievedUser.status,
  };
  return returnData;
};
