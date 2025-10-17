const express = require("express");
const authMiddleware = require("../auth/auth");
const {
  createMultiExam,
  getAllMultiExams,
  deleteMultiExamById,
  getMultiExamsByClass,
  getMultiExamsBySubject,
} = require("../controllers/multiExam.controller");

const router = express.Router();

router.post(
  "/create",
  authMiddleware(["SCHOOL", "principal"]),
  createMultiExam
);
router.get(
  "/all",
  authMiddleware(["SCHOOL", "principal", "TEACHER", "STUDENT"]),
  getAllMultiExams
);
router.get(
  "/class/:classId",
  authMiddleware(["SCHOOL", "principal", "TEACHER", "STUDENT", "PARENT"]),
  getMultiExamsByClass
);
router.get(
  "/subject",
  authMiddleware(["SCHOOL", "principal", "TEACHER"]),
  getMultiExamsBySubject
);
router.delete(
  "/delete/:id",
  authMiddleware(["SCHOOL", "principal", "TEACHER"]),
  deleteMultiExamById
);

module.exports = router;
