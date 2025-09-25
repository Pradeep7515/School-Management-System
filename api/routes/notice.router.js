const express = require("express");
const authMiddleware = require("../auth/auth");

const {
  createNotice,
  updateCalssWithId,
  deleteNoticeWithId,
  getAllNotices,
  getTeacherNotices,
  getStudentNotices,
} = require("../controllers/notice.controller");

const router = express.Router();
router.post(
  "/create",
  authMiddleware(["SCHOOL", "principal", "clerk"]),
  createNotice
);
router.get(
  "/all",
  authMiddleware(["SCHOOL", "principal", "clerk"]),
  getAllNotices
);
router.get("/teacher", authMiddleware(["TEACHER"]), getTeacherNotices);
router.get("/student", authMiddleware(["STUDENT"]), getStudentNotices);
router.patch(
  "/update/:id",
  authMiddleware(["SCHOOL", "principal"]),
  updateCalssWithId
);
router.delete(
  "/delete/:id",
  authMiddleware(["SCHOOL", "principal"]),
  deleteNoticeWithId
);

module.exports = router;
