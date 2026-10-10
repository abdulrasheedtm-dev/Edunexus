const hodServices = require("../service/hod.service/hodservicehandler");
exports.removeDepartmentHod = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const departmentId = req.resolvedDepartmentId;
  await hodServices.removeDepartmentHOD(
    departmentId,
    authenticatedInstitutionId,
  );
  return res.sendStatus(200);
};
