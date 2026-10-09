const classServices = require("../service/class.service/classhandler");
exports.createClassController = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const academicYearId = req.resolvedAcademicYearId;
  const departmentId = req.resolvedDepartmentId;
  const { classCode, name } = req.body;
  const data = {
    classCode: classCode,
    name: name,
    departmentId: departmentId,
    academicYearId: academicYearId,
  };
  await classServices.createClass(data, authenticatedInstitutionId);
  return res.sendStatus(201);
};
