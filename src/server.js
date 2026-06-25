// src/server.js
// Entry point — wires everything together

require("dotenv").config();

const express = require("express");
const rateLimiter = require("./rateLimiter");
const routes = require("./routes");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Apply rate limiter to all /api/* routes
// Routes that don't start with /api are NOT rate limited (e.g. /health)
app.use("/api", rateLimiter);

// Register all routes
app.use("/", routes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

app.listen(PORT, () => {
  console.log(` Server running at http://localhost:${PORT}`);
  console.log(`Rate limit: ${process.env.RATE_LIMIT_MAX} requests / ${process.env.RATE_LIMIT_WINDOW_SEC}s`);
});

module.exports = app;
