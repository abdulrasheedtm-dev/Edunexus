const studentFeeServices = require("../service/studentfee.service/studentfeehandler");
exports.createStudentFeeController = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const studentId = req.resolvedStudentId;
  const feeStructureId = req.resolvedFeeStructureId;
  await studentFeeServices.createStudentFee(
    authenticatedInstitutionId,
    studentId,
    feeStructureId,
  );
  return res.sendStatus(201);
};
