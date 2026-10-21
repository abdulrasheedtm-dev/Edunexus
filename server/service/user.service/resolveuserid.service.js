const User = require("../../models/user.model");
const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
exports.resolveUserId = async (authenticatedInstitutionId, institutionalId) => {
  if (!authenticatedInstitutionId || !institutionalId) {
    throw new InvalidRequestError();
  }
  let retrievedUser;
  try {
    retrievedUser = await User.findOne({
      institutionId: authenticatedInstitutionId,
      institutionalId: institutionalId,
    }).select("_id institutionId role");
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedUser) {
    throw new ResourceUnavailableError();
  }
  const data = {
    institutionId: retrievedUser.institutionId.toString(),
    userId: retrievedUser._id.toString(),
    role: retrievedUser.role,
  };
  return data;
};
