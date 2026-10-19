const uaparser = require("ua-parser-js");
exports.deviceInformation = (req) => {
  const userAgent = req.headers["user-agent"] || "";
  const extractedData = new uaparser(userAgent);
  const deviceInformation = {
    os: extractedData.getOS().name || "Unknown",
    browser: extractedData.getBrowser().name || "Unknown",
    deviceType: extractedData.getDevice().type || "Unknown",
  };
  return deviceInformation;
};
