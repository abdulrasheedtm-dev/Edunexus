const { customAlphabet } = require("nanoid");
const generateRandom = customAlphabet(
  "1234567890abcdefghijklmnopqrstuvwxyz",
  10,
);
exports.generateInstitutionalId = () => {
  return `inststud${generateRandom()}`;
};
