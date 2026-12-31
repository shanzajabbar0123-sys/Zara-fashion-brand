const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

// Auth Verification Middleware (Section 4 Requirement)
const verifyAuthHeader = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Unauthorized: Missing Firebase Bearer Token" });
  }
  req.token = authHeader.split(" ")[1];
  next();
};

// Public Health & Catalog Endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "OK", brand: "ZARA Fashion API", timestamp: new Date().toISOString() });
});

// Protected Order Analytics Endpoint
app.post("/api/orders/validate", verifyAuthHeader, (req, res) => {
  const { items, totalAmount } = req.body;
  if (!items || items.length === 0) {
    return res.status(400).json({ error: "Bag cannot be empty" });
  }
  res.json({
    verified: true,
    message: "Order payload verified by Zara Express Server",
    totalAmount,
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Zara Backend running on http://localhost:${PORT}`));