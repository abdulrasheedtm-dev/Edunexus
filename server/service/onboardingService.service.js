const IdGenerationService = require("../util/idgenerationservice");
const config = require("../config/config");
const mongoose = require("mongoose");
const User = require("../models/user.model");
const ServiceUnavailableError = require("../errors/serviceerror");
const InvalidRequestError = require("../errors/invalidrequest");
const BadRequestError = require("../errors/badrequest");
const ConflictError = require("../errors/conflicterror");
const InstitutionService = require("../service/institution.service/createinstitution.service");
const bcrypt = require("bcrypt");
const Institution = require("../models/institution.model");
const ResourceUnavailableError = require("../errors/resourceunavailableerror");
const {
  createAuditEvent,
} = require("../service/audit.service/createauditevent.service");
exports.institutionOnboarding = async (
  onboardingKey,
  institutionData,
  userData,
) => {
  if (
    !onboardingKey ||
    !institutionData ||
    !userData ||
    !institutionData.institutionCode ||
    !institutionData.name ||
    !institutionData.email ||
    !institutionData.phone ||
    !userData.name ||
    !userData.email ||
    !userData.password
  ) {
    throw new InvalidRequestError();
  }
  if (onboardingKey !== config.EDUNEXUS_ONBOARDING_SECRET) {
    throw new InvalidRequestError();
  }
  const session = await mongoose.startSession();
  await session.startTransaction();
  let createdOwner;
  const saltCount = 10;
  let hashedpassword;
  let createdInstitution;
  let updatedSetup;
  try {
    createdInstitution = await InstitutionService.createInstitution(
      institutionData,
      session,
    );
    try {
      hashedpassword = await bcrypt.hash(userData.password, saltCount);
    } catch {
      throw new ServiceUnavailableError();
    }
    const generatedInstitutionalId = IdGenerationService(
      createdInstitution._id,
    );
    try {
      createdOwner = new User({
        institutionalId: generatedInstitutionalId,
        institutionId: createdInstitution._id,
        name: userData.name,
        email: userData.email,
        passwordHash: hashedpassword,
        role: "owner",
        status: "active",
        mustChangePassword: true,
      });
      await createdOwner.save({ session });
    } catch (error) {
      if (error.code === 11000) {
        throw new ConflictError();
      }
      if (error.name === "ValidationError") {
        throw new BadRequestError();
      }
      if (error.name === "CastError") {
        throw new InvalidRequestError();
      }
      throw new ServiceUnavailableError();
    }
    try {
      updatedSetup = await Institution.findOneAndUpdate(
        { _id: createdInstitution._id },
        {
          $set: {
            setupCompleted: true,
          },
        },
        { session, new: true, runValidators: true },
      );
    } catch (error) {
      if (error.name === "CastError") {
        throw new InvalidRequestError();
      }
      throw new ServiceUnavailableError();
    }
    if (!updatedSetup) {
      throw new ResourceUnavailableError();
    }
    await session.commitTransaction();
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    await session.endSession();
  }
  const returnData = {
    institutionName: createdInstitution.name,
    institutionCode: createdInstitution.institutionCode,
    userInstitutionalId: createdOwner.institutionalId,
    userEmail: createdOwner.email,
    setupCompleted: updatedSetup.setupCompleted,
  };
  const auditPayload = {
    actor: "system",
    institutionId: createdInstitution._id,
    action: "INSTITUTION_INITIALIZED",
    resource: {
      resourceType: "institution",
      resourceId: createdInstitution._id,
    },
    changes: {
      before: null,
      after: {
        institutionName: createdInstitution.name,
        institutionCode: createdInstitution.institutionCode,
      },
    },
    reason: "New Institution creation",
  };
  createAuditEvent(auditPayload).catch((error) => {
    console.error(
      `[Audit Failed] Failed to record INSTITUTION_INITIALIZED for institution ${createdInstitution._id}:`,
      error.message || error,
    );
  });
  return returnData;
};
