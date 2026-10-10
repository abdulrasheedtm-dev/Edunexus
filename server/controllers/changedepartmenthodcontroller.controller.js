const hodServices = require("../service/hod.service/hodservicehandler");
exports.changeDepartmentHod = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const departmentId = req.resolvedDepartmentId;
  const newHodUserId = req.resolvedUserId;
  await hodServices.changeDepartmentHOD(
    departmentId,
    newHodUserId,
    authenticatedInstitutionId,
  );
  return res.sendStatus(200);
};
