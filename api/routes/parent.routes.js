const express = require("express");
const bcrypt = require("bcrypt");
const Parent = require("../models/parent.model.js"); // Already defined with guardianSchema
const {
  loginParent,
  registerParent,
  getAllParent,
  updateParentStatus,
} = require("../controllers/parent.controller.js");
const router = express.Router();

// Parent register/update
router.post("/register", registerParent);

router.post("/login", loginParent);

router.get("/parents", getAllParent);

router.patch(
  "/parents/:parentId/guardian/:guardianId/status",
  updateParentStatus
);

module.exports = router;
