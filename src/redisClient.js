// src/redisClient.js
// Creates and exports a single Redis connection

const { createClient } = require("redis");

const client = createClient({
  url: process.env.REDIS_URL || "redis://localhost:6379",
});

client.on("error", (err) => console.error("Redis error:", err));
client.on("connect", () => console.log("✅ Connected to Redis"));

// Connect when this file is first loaded
client.connect();

module.exports = client;
