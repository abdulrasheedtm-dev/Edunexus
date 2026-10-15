const ForbiddenError = require("../errors/forbiddenerror");
const institutionServices = require("../service/institution.service/institutionservicehandler");
exports.changeInstitutionStatusController = async (req, res, next) => {
  try {
    const institutionId = req.resolvedInstitutionId;
    const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
    const role = req.userContext?.role;
    const { status } = req.body;
    if (
      role === "owner" &&
      status === "inactive" &&
      String(authenticatedInstitutionId) === institutionId
    ) {
      throw new ForbiddenError();
    }
    const data = {
      _id: institutionId,
      status: status,
    };
    await institutionServices.changeInstitutionStatus(data);
    return res.sendStatus(200);
  } catch (error) {
    next(error);
  }
};
