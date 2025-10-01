const express = require("express");
const authMiddleware = require("../auth/auth");
const {
  markAttendance,
  getAttendance,
  checkAttendance,
} = require("../controllers/attendance.controller");
const router = express.Router();
router.post("/mark", authMiddleware(["TEACHER"]), markAttendance);
router.get(
  "/:studentId",
  authMiddleware(["SCHOOL", "STUDENT", "clerk", "PARENT"]),
  getAttendance
);
router.get(
  "/check/:classId",
  authMiddleware(["TEACHER", "clerk"]),
  checkAttendance
);

module.exports = router;
