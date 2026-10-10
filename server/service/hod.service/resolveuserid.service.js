const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const User = require("../../models/user.model");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
exports.resolveUserId = async (
  authenticatedInstitutionId,
  institutionalId,
  name,
) => {
  if (!authenticatedInstitutionId || !institutionalId || !name) {
    throw new InvalidRequestError();
  }
  let retrievedUser;
  try {
    retrievedUser = await User.findOne({
      institutionId: authenticatedInstitutionId,
      institutionalId: institutionalId,
      name: name,
    }).select("_id");
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!retrievedUser) {
    throw new ResourceUnavailableError();
  }
  return retrievedUser._id.toString();
};
