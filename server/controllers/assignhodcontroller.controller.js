const hodServices = require("../service/hod.service/hodservicehandler");
exports.assignDepartmentHod = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const departmentId = req.resolvedDepartmentId;
  const hodUserId = req.resolvedUserId;
  await hodServices.assignDepartmentHOD(
    departmentId,
    hodUserId,
    authenticatedInstitutionId,
  );
  return res.sendStatus(201);
};
