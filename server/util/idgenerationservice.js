const crypto = require("node:crypto");
const generateInstitutionalId = (institutionId) => {
  const institutionCreationTime = institutionId.toString().substring(0, 8);
  const timeStampMillis = parseInt(institutionCreationTime, 16) * 1000;
  const year = new Date(timeStampMillis).getFullYear();
  const randomCharacters = crypto.randomBytes(6).toString("hex").toUpperCase();
  return `INST-${year}-${randomCharacters}`;
};
module.exports = generateInstitutionalId;
