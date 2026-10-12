const teacherAssignmentServices = require("../service/teacherAssignment.service/teacherassignmenthandler");
exports.changeTeacherAssignmentStatus = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const teacherAssignmentId = req.resolvedTeacherAssignmentId;
  const { status } = req.body;
  const data = {
    teacherAssignmentId: teacherAssignmentId,
    status: status,
  };
  await teacherAssignmentServices.changeTeacherAssignmentStatus(
    data,
    authenticatedInstitutionId,
  );
  return res.sendStatus(200);
};
