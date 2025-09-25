const express = require("express");
const authMiddleware = require("../auth/auth");
const {
  createFees,
  getAllFees,
  getStudentfeesOwnData,
} = require("../controllers/fees.controller");

const router = express.Router();

router.post("/create", authMiddleware(["SCHOOL", "clerk"]), createFees);
router.get("/all", authMiddleware(["SCHOOL", "STUDENT", "clerk"]), getAllFees);
router.get(
  "/student/fees",
  authMiddleware(["SCHOOL", "STUDENT", "clerk"]),
  getStudentfeesOwnData
);

module.exports = router;
