const onboardingService = require("../service/onboardingService.service");
exports.onboardingController = async (req, res, next) => {
  const {
    institutionCode,
    institution_name,
    institution_email,
    phone,
    user_name,
    email,
    password,
  } = req.body;
  const onboardingKey = req.verifiedKey;
  const institutionData = {
    institutionCode: institutionCode,
    name: institution_name,
    email: institution_email,
    phone: phone,
  };
  const userData = {
    name: user_name,
    email: email,
    password: password,
  };
  const createdResponse = await onboardingService.institutionOnboarding(
    onboardingKey,
    institutionData,
    userData,
  );
  return res.status(200).json({
    createdResponse,
  });
};
