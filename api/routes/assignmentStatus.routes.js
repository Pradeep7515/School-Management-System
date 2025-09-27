const express = require("express");
const authMiddleware = require("../auth/auth");
const {
  getStatusesByAssignment,
  updateStudentStatus,
} = require("../controllers/assignmentStatus.controller");

const router = express.Router();

// Fetch all students’ statuses for a specific assignment
// Example: GET /api/assignmentStatus/assignment/:assignmentId
router.get(
  "/assignment/:assignmentId",
  authMiddleware(["TEACHER"]),
  getStatusesByAssignment
);

// Update a single student’s status for an assignment
// Example: PATCH /api/assignmentStatus/status/:id
router.patch("/status/:id", authMiddleware(["TEACHER"]), updateStudentStatus);

module.exports = router;
