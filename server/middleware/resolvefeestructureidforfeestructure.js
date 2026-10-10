const resolveFeeStructureId = require("../service/feestructure.service/resolvefeestructureid.service");
const feeStructureIdResolver = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const academicYearId = req.resolvedAcademicYearId;
  const classId = req.resolvedClassId;
  const { feeType, dueDate } = req.body;
  const retrievedFeeStructure =
    await resolveFeeStructureId.resolveFeeStructureId(
      authenticatedInstitutionId,
      classId,
      academicYearId,
      feeType,
      dueDate,
    );
  req.resolvedFeeStructureId = retrievedFeeStructure.feeStructureId;
  req.resolvedInstitutionId = retrievedFeeStructure.institutionId;
  next();
};
module.exports = feeStructureIdResolver;
