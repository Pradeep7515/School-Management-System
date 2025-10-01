const express = require("express");
const authMiddleware = require("../auth/auth");

const {
  createSchedule,
  updateScheduleWithId,
  deleteScheduleWithId,
  getScheduleWithClass,
  getScheduleWithId,
  getScheduleWithTeacher,
} = require("../controllers/schedule.controller");

const router = express.Router();
router.post("/create", authMiddleware(["SCHOOL", "clerk"]), createSchedule);
router.get(
  "/fetch-with-class/:id",
  authMiddleware(["SCHOOL", "TEACHER", "STUDENT", "clerk", "PARENT"]),
  getScheduleWithClass
);
router.get(
  "/fetch-with-teacher/:id",
  authMiddleware(["TEACHER"]),
  getScheduleWithTeacher
);
router.get(
  "/fetch/:id",
  authMiddleware(["SCHOOL", "clerk"]),
  getScheduleWithId
);
router.post(
  "/update/:id",
  authMiddleware(["SCHOOL", "clerk"]),
  updateScheduleWithId
);
router.delete(
  "/delete/:id",
  authMiddleware(["SCHOOL", "clerk"]),
  deleteScheduleWithId
);

module.exports = router;
