const express = require("express");
const authMiddleware = require("../auth/auth");
const {
  registerTeacher,
  getTeachersWithQuery,
  loginTeacher,
  updateTeacher,
  getTeacherOwnData,
  getTeacherWithId,
  deleteTeacherWithId,
  updateTeacherStatus,
} = require("../controllers/teacher.controller");

const router = express.Router();
router.post(
  "/register",
  authMiddleware(["SCHOOL", "principal"]),
  registerTeacher
);
router.get(
  "/all",
  authMiddleware(["SCHOOL", "principal", "clerk"]),
  getTeachersWithQuery
);
router.post("/login", loginTeacher);
router.patch(
  "/update/:id",
  authMiddleware(["SCHOOL", "principal"]),
  updateTeacher
);
router.get("/fetch-single", authMiddleware(["TEACHER"]), getTeacherOwnData);
router.get(
  "/fetch/:id",
  authMiddleware(["SCHOOL", "principal"]),
  getTeacherWithId
);
router.delete(
  "/delete/:id",
  authMiddleware(["SCHOOL", "principal"]),
  deleteTeacherWithId
);
router.patch(
  "/status/:id",
  authMiddleware(["SCHOOL", "principal"]),
  updateTeacherStatus
);

module.exports = router;
