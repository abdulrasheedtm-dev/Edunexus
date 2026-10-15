const BadRequestError = require("../errors/badrequest");
const queryAuditEvents = require("../service/audit.service/queryauditevent.service");
exports.queryAuditEventsController = async (req, res, next) => {
  const authenticatedInstitutionId = req.verifiedAccessToken.institutionId;
  const { role } = req.query;
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
  let data = {
    page: page,
    limit: limit,
  };
  if (role) {
    const allowedRoles = [
      "owner",
      "principal",
      "admin",
      "accountant",
      "hod",
      "teacher",
    ];
    const SYSTEM = "system";
    if (allowedRoles.includes(role)) {
      data.actor = "user";
      data.role = role;
    }
    if (role === SYSTEM) {
      data.actor = role;
    }
    if (!allowedRoles.includes(role) && role !== SYSTEM) {
      return next(new BadRequestError());
    }
  }

  const auditEvents = await queryAuditEvents.queryAuditEvents(
    authenticatedInstitutionId,
    data,
  );
  return res.status(200).json({
    success: true,
    events: auditEvents,
  });
};
