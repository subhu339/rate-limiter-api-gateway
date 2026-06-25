// src/routes.js
// Your actual API endpoints (the stuff behind the rate limiter)

const express = require("express");
const router = express.Router();

// Public endpoint — no rate limit
router.get("/health", (req, res) => {
  res.json({ status: "OK", message: "Server is running" });
});

// Protected endpoint — rate limited
// Simulates a "search products" API like Flipkart
router.get("/api/products", (req, res) => {
  const products = [
    { id: 1, name: "iPhone 15", price: 79999 },
    { id: 2, name: "Samsung S24", price: 74999 },
    { id: 3, name: "OnePlus 12", price: 64999 },
  ];

  res.json({
    success: true,
    data: products,
    requestedBy: req.ip,
  });
});

// Protected endpoint — rate limited
// Simulates a "get user profile" API
router.get("/api/user/:id", (req, res) => {
  res.json({
    success: true,
    data: {
      id: req.params.id,
      name: "Rahul Sharma",
      email: "rahul@example.com",
    },
  });
});

module.exports = router;
