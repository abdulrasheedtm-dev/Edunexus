const resolveStudentFeeId = require("../service/payment.service/resolvestudentfeeid.service");
const studentFeeIdResolver = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const studentId = req.resolvedStudentId;
  const feeStructureId = req.resolvedFeeStructureId;
  const retrievedStudentFeeId = await resolveStudentFeeId.resolveStudentFeeId(
    authenticatedInstitutionId,
    studentId,
    feeStructureId,
  );
  req.resolvedStudentFeeId = retrievedStudentFeeId;
  next();
};
module.exports = studentFeeIdResolver;
