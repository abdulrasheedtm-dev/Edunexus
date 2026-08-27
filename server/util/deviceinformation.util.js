const uaparser = require("ua-parser-js");
exports.deviceInformation = (req) => {
  const userAgent = req.headers["user-agent"] || "";
  const extractedData = new uaparser(userAgent);
  const deviceInformation = {
    os: extractedData.getOs().name || "Unknown",
    browser: extractedData.getBrowser().name || "Unknown",
    deviceType: extractedData.getDevice().name || "Unknown",
  };
  return deviceInformation;
};
