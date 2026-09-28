const IdGenerationService = require("../../util/idgenerationservice");
const User = require("../../models/user.model");
const ServiceUnavailableError = require("../../errors/serviceerror");
const InvalidRequestError = require("../../errors/invalidrequest");
const BadRequestError = require("../../errors/badrequest");
const ConflictError = require("../../errors/conflicterror");
const bcrypt = require("bcrypt");
const Institution = require("../../models/institution.model");
const ResourceUnavailableError = require("../../errors/resourceunavailableerror");
exports.createUser = async (
  authenticatedInstitutionId,
  name,
  email,
  password,
  role,
) => {
  if (!authenticatedInstitutionId || !name || !email || !password || !role) {
    throw new InvalidRequestError();
  }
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
  const generatedInstitutionalId = IdGenerationService.generateInstitutionalId(
    retrievedInstitution._id,
  );
  let hashedpassword;
  const saltCount = 10;
  try {
    hashedpassword = await bcrypt.hash(password, saltCount);
  } catch {
    throw new ServiceUnavailableError();
  }
  let createdUser;
  try {
    createdUser = new User({
      institutionalId: generatedInstitutionalId,
      institutionId: authenticatedInstitutionId,
      name: name,
      email: email,
      passwordHash: hashedpassword,
      role: role,
      status: "active",
      mustChangePassword: true,
    });
    await createdUser.save();
  } catch (error) {
    if (error.name === "ValidationError") {
      throw new BadRequestError();
    }
    if (error.name === "CastError") {
      throw new InvalidRequestError();
    }
    if (error.code === 11000) {
      throw new ConflictError();
    }
    throw new ServiceUnavailableError();
  }
  const returnData = {
    institutionalId: createdUser.institutionalId,
    name: createdUser.name,
    email: createdUser.email,
    role: createdUser.role,
    status: createdUser.status,
  };
  return returnData;
};
