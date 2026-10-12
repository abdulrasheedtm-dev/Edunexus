const { redisclient } = require("../config/redisconfig");
const changePasswordSessionRateLimiter = async (req, res, next) => {
  const WINDOWTIME_IN_SECONDS = 15 * 60;
  const MAXLIMIT = 5;
  let currentCount;
  let ttlSeconds;
  const userId = req.verifiedPasswordChangeToken.userId;
  const sessionId = req.verifiedSession.sessionId;
  const rateLimitingLuaScript = `local current=redis.call('INCR',KEYS[1])
  if(current==1) then 
  redis.call('EXPIRE',KEYS[1],ARGV[1])
  end
  local ttl=redis.call('TTL',KEYS[1])
  if (ttl==-1) then
  redis.call('EXPIRE',KEYS[1],ARGV[1])
  ttl=redis.call('TTL',KEYS[1])
  end
  return {current,ttl}`;
  try {
    const ip = req.ip;
    const redisKey = `passwordChangeSessionLimit:${ip}:${userId}:${sessionId}`;
    const [count, ttl] = await redisclient.eval(rateLimitingLuaScript, {
      keys: [redisKey],
      arguments: [String(WINDOWTIME_IN_SECONDS)],
    });
    currentCount = count;
    ttlSeconds = ttl;
    if (ttlSeconds === -2) {
      throw new Error("No key created");
    }
    if (ttlSeconds <= 0) {
      console.log("Invalid TTL detected");
      throw new Error("Invalid TTL detected");
    }
  } catch (error) {
    console.log(error);
    return res.status(503).json({
      error: "Service Unavailable Error",
      message:
        "Currently EduNexus is facing some issues, please try after some time",
    });
  }
  let remainingTime = ttlSeconds;
  res.setHeader("X-RateLimit-Limit", MAXLIMIT);
  res.setHeader("X-RateLimit-Remaining", Math.max(0, MAXLIMIT - currentCount));
  res.setHeader(
    "X-RateLimit-Reset",
    Math.ceil(Date.now() / 1000) + remainingTime,
  );
  if (currentCount <= MAXLIMIT) {
    return next();
  }
  res.setHeader("Retry-After", remainingTime);
  return res.status(429).json({
    error: "Too many requests",
    message: `Too many password change attempts please try again in ${Math.ceil(remainingTime / 60)} minutes`,
    retryAfterSeconds: remainingTime,
  });
};
module.exports = changePasswordSessionRateLimiter;
