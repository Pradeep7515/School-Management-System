const express = require("express");
const router = express.Router();
const {
  registerClerk,
  loginClerk,
  getAllClerks,
} = require("../controllers/clerk.controller");
const authMiddleware = require("../auth/auth");

// Register clerk/principal (accessible by SCHOOL role only)
router.post("/register", registerClerk);

// Clerk login
router.post("/login", loginClerk);

// Get all clerks
router.get("/all", authMiddleware(["SCHOOL"]), getAllClerks);

module.exports = router;
