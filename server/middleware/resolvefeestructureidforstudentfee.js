const feeStructureIdResolver = require("../service/studentfee.service/resolvefeestructureid.service");
const resolveFeeStructureId = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const academicYearId = req.resolvedAcademicYearId;
  const classId = req.resolvedClassId;
  const { feeType, dueDate } = req.body;
  const retrievedFeeStructureId =
    await feeStructureIdResolver.resolveFeeStructureId(
      authenticatedInstitutionId,
      academicYearId,
      classId,
      feeType,
      dueDate,
    );
  req.resolvedFeeStructureId = retrievedFeeStructureId;
  next();
};
module.exports = resolveFeeStructureId;
