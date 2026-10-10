const feeStructureServices = require("../service/feestructure.service/feestructurehandler");
exports.createFeeStructureController = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const academicYearId = req.resolvedAcademicYearId;
  const classId = req.resolvedClassId;
  const { feeType, dueDate, amount } = req.body;
  const data = {
    classId: classId,
    academicYearId: academicYearId,
    feeType: feeType,
    dueDate: dueDate,
    amount: amount,
  };
  await feeStructureServices.createFeeStructure(
    authenticatedInstitutionId,
    data,
  );
  return res.sendStatus(201);
};
