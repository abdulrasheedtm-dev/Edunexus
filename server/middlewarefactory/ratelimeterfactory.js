const rateLimiterLuaScript = `
local key=KEYS[1]
local limit=tonumber(ARGV[1])
local window=tonumber(ARGV[2])
local current=redis.call('GET',key)
if (current and tonumber(current)>=limit) then return {0,tonumber(current)}
end
current=redis.call('INCR',key)
if (tonumber(current==1)) then redis.call('EXPIRE',key,window)
end
return {1,tonumber(current)}`;
function rateLimiterFactory(
  redisclient,
  {
    name,
    keyFn,
    max,
    window,
    countFailedOnly = false,
    message = "Too many requests. Please try again later.",
  },
) {
  return async (req, res, next) => {
    try {
      const key = keyFn(req);
      if (!key) {
        return next();
      }
      const redisKey = `rl:${name}:${key}`;
      if (countFailedOnly) {
        const currentCount = await redisclient.get(redisKey);
        if (currentCount && parseInt(currentCount, 10) >= max) {
          return res.status(429).json({
            error: true,
            message: message,
          });
        }
        res.on("finish", async () => {
          try {
            if (res.statusCode >= 400) {
              const multi = redisclient.multi();
              multi.incr(redisKey);
              multi.expire(redisKey, window);
              await multi.exec();
            } else if (res.statusCode >= 200 && res.statusCode < 400) {
              await redisclient.del(redisKey);
            }
          } catch (error) {
            console.error(
              "[REDIS RATE-LIMITER ERROR] Failed to update redis rate limiter",
              error,
            );
          }
        });
        return next();
      }
      const result = await redisclient.eval(rateLimiterLuaScript, {
        keys: [redisKey],
        arguments: [String(max), String(window)],
      });
      const [allowed] = result;
      if (allowed === 0) {
        return res.status(429).json({
          error: true,
          message: message,
        });
      }
      next();
    } catch (error) {
      console.error(`[RATE-LIMITER ERROR] ${name}:`, error);
      next();
    }
  };
}
module.exports = rateLimiterFactory;
