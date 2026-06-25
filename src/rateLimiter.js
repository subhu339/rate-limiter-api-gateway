// src/rateLimiter.js
// This is the "traffic cop" — runs before every API request

const redisClient = require("./redisClient");

const MAX_REQUESTS = parseInt(process.env.RATE_LIMIT_MAX) || 5;
const WINDOW_SECONDS = parseInt(process.env.RATE_LIMIT_WINDOW_SEC) || 60;

async function rateLimiter(req, res, next) {
  // Use IP address as the unique key for each user
  const userKey = `rate_limit:${req.ip}`;

  try {
    // Step 1: Get current request count for this user from Redis
    const currentCount = await redisClient.get(userKey);

    if (currentCount === null) {
      // First request from this user — set count to 1, start the timer
      await redisClient.set(userKey, 1, { EX: WINDOW_SECONDS });

      // Add helpful headers so the user knows their limit
      res.set("X-RateLimit-Limit", MAX_REQUESTS);
      res.set("X-RateLimit-Remaining", MAX_REQUESTS - 1);

      return next(); // Allow the request through
    }

    const count = parseInt(currentCount);

    if (count >= MAX_REQUESTS) {
      // Too many requests — block them
      const ttl = await redisClient.ttl(userKey); // seconds until reset

      res.set("X-RateLimit-Limit", MAX_REQUESTS);
      res.set("X-RateLimit-Remaining", 0);
      res.set("Retry-After", ttl);

      return res.status(429).json({
        error: "Too Many Requests",
        message: `Limit is ${MAX_REQUESTS} requests per ${WINDOW_SECONDS}s. Try again in ${ttl}s.`,
        retryAfter: ttl,
      });
    }

    // Still within limit — increment the counter
    await redisClient.incr(userKey);

    res.set("X-RateLimit-Limit", MAX_REQUESTS);
    res.set("X-RateLimit-Remaining", MAX_REQUESTS - count - 1);

    return next(); // Allow the request through
  } catch (err) {
    // If Redis is down, don't block the user — fail open
    console.error("Rate limiter error:", err.message);
    return next();
  }
}

module.exports = rateLimiter;
