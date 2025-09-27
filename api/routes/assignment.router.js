const express = require("express");
const authMiddleware = require("../auth/auth");
const {
  createAssignment,
  getAssignmentsByClass,
  getAllAssignments,
  updateAssignmentWithId,
  deleteAssignmentWithId,
  updateAssignmentStatus,
} = require("../controllers/assignment.controller");

const router = express.Router();

router.post("/create", authMiddleware(["SCHOOL", "TEACHER"]), createAssignment);
router.get(
  "/class/:id",
  authMiddleware(["SCHOOL", "TEACHER", "STUDENT"]),
  getAssignmentsByClass
);
router.get(
  "/all",
  authMiddleware(["SCHOOL", "TEACHER", "STUDENT"]),
  getAllAssignments
);
router.patch(
  "/status/:id",
  authMiddleware(["SCHOOL", "principal", "TEACHER"]),
  updateAssignmentStatus
);
router.post(
  "/update/:id",
  authMiddleware(["SCHOOL", "TEACHER"]),
  updateAssignmentWithId
);

router.delete(
  "/delete/:id",
  authMiddleware(["SCHOOL", "TEACHER"]),
  deleteAssignmentWithId
);

module.exports = router;
