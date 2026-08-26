const { createClient } = require("redis");
const config = require("../config/config");
const redisclient = createClient({ url: config.REDIS_URL });
async function redisconnect() {
  redisclient.on("error", (err) =>
    console.log("There was a problem connecting to Redis", err),
  );
  redisclient.on("connect", () => console.log("Redis Connected "));
  await redisclient.connect();
}
module.exports = { redisconnect, redisclient };
