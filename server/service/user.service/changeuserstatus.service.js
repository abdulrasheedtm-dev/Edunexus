const User = require("../../models/user.model");
const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const BadRequestError = require("../../errors/badrequest");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
exports.changeUserStatus = async (
  authenticatedInstitutionId,
  userId,
  status,
) => {
  if (!authenticatedInstitutionId || !userId || !status) {
    throw new InvalidRequestError();
  }
  if (status !== "active" && status !== "inactive") {
    throw new BadRequestError();
  }
  let updatedUserStatus;
  try {
    updatedUserStatus = await User.findOneAndUpdate(
      { institutionId: authenticatedInstitutionId, _id: userId },
      {
        $set: {
          status: status,
        },
      },
      { returnDocument: "after", runValidators: true },
    );
  } catch (error) {
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    throw new ServiceUnavailableError();
  }
  if (!updatedUserStatus) {
    throw new ResourceUnavailableError();
  }
  const returnData = {
    institutionalId: updatedUserStatus.institutionalId,
    name: updatedUserStatus.name,
    role: updatedUserStatus.role,
    status: updatedUserStatus.status,
  };
  return returnData;
};
