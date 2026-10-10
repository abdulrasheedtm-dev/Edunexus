const institutionServices = require("../service/institution.service/institutionservicehandler");
exports.updateInstitutionController = async (req, res, next) => {
  const institutionId = req.resolvedInstitutionId;
  const { name, email, phone } = req.body;
  const data = {
    _id: institutionId,
    name: name,
    email: email,
    phone: phone,
  };
  await institutionServices.updateInstitution(data);
  return res.sendStatus(200);
};
