const teacherAssignmentServices = require("../service/teacherAssignment.service/teacherassignmenthandler");
exports.getTeacherAssignmentController = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const teacherId = req.resolvedTeacherId;
  const retrievedTeacherAssignment =
    await teacherAssignmentServices.getTeacherAssignment(
      teacherId,
      authenticatedInstitutionId,
    );
  return res.status(200).json({
    success: true,
    data: retrievedTeacherAssignment,
  });
};
