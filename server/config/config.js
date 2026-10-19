if (!process.env.PORT) {
  throw new Error("PORT has not been defined in environmental variable");
}
if (!process.env.MONGODB_URI) {
  throw new Error("MongoDB URI has not been defined in environmental variable");
}
if (!process.env.JWT_SECRET_KEY) {
  throw new Error(
    "JWT_SECRET_KEY has not been defined in environmental variable",
  );
}
if (!process.env.JWT_ACCESS_TTL) {
  throw new Error(
    "JWT_ACCESS_TTL has not been defined in environmental variable",
  );
}
if (!process.env.JWT_REFRESH_KEY) {
  throw new Error(
    "JWT_REFRESH_KEY has not been defined in environmental variable",
  );
}
if (!process.env.JWT_REFRESH_TTL) {
  throw new Error(
    "JWT_REFRESH_TTL has not been defined in environmental variable",
  );
}
if (!process.env.REDIS_URL) {
  throw new Error("REDIS_URL has not been defined in environmental variable");
}
if (!process.env.COOKIE_REFRESH_TTL) {
  throw new Error(
    "COOKIE_REFERSH_TTL has not been defined in environmental variable",
  );
}
if (!process.env.JWT_PASSWORD_CHANGE_ACCESS_KEY) {
  throw new Error(
    "JWT_PASSWORD_CHANGE_ACCESS_KEY has not been defined in environmental variable",
  );
}
if (!process.env.JWT_PASSWORD_CHANGE_ACCESS_TTL) {
  throw new Error(
    "JWT_PASSWORD_CHANGE_ACCESS_TTL has not been defined in environmental variable",
  );
}
if (!process.env.EDUNEXUS_ONBOARDING_SECRET) {
  throw new Error(
    "EDUNEXUS_ONBOARDING_SECRET has not been defined in environmental variable",
  );
}
if (!process.env.EDUNEXUS_FRONTEND_URL) {
  throw new Error(
    "EDUNEXUS_FRONTEND_URL has not been defined in environmental variable",
  );
}
const config = {
  PORT: process.env.PORT,
  MONGODB_URI: process.env.MONGODB_URI,
  JWT_SECRET_KEY: process.env.JWT_SECRET_KEY,
  JWT_ACCESS_TTL: process.env.JWT_ACCESS_TTL,
  JWT_REFRESH_KEY: process.env.JWT_REFRESH_KEY,
  JWT_REFRESH_TTL: process.env.JWT_REFRESH_TTL,
  REDIS_URL: process.env.REDIS_URL,
  COOKIE_REFRESH_TTL: process.env.COOKIE_REFRESH_TTL,
  JWT_PASSWORD_CHANGE_ACCESS_KEY: process.env.JWT_PASSWORD_CHANGE_ACCESS_KEY,
  JWT_PASSWORD_CHANGE_ACCESS_TTL: process.env.JWT_PASSWORD_CHANGE_ACCESS_TTL,
  EDUNEXUS_ONBOARDING_SECRET: process.env.EDUNEXUS_ONBOARDING_SECRET,
  EDUNEXUS_FRONTEND_URL: process.env.EDUNEXUS_FRONTEND_URL,
};
module.exports = config;
