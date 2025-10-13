const express = require("express");
const authMiddleware = require("../auth/auth");
const {
  registerStudent,
  getStudentsWithQuery,
  loginStudent,
  updateStudent,
  getStudentOwnData,
  getStudentWithId,
  deleteStudentWithId,
  updateStudentStatus,
  getStudentWithClassId,
} = require("../controllers/student.controller");

const router = express.Router();
router.post("/register", authMiddleware(["SCHOOL", "clerk"]), registerStudent);
router.get(
  "/all",
  authMiddleware(["SCHOOL", "STUDENT", "TEACHER", "clerk", "principal"]),
  getStudentsWithQuery
);
router.post("/login", loginStudent);
router.patch("/update/:id", authMiddleware(["SCHOOL", "clerk"]), updateStudent);
router.get(
  "/fetch-single",
  authMiddleware(["STUDENT", "PARENT", "clerk", "principal"]),
  getStudentOwnData
);
router.get(
  "/fetch/:id",
  authMiddleware(["SCHOOL", "clerk", "TEACHER", "principal"]),
  getStudentWithId
);
router.get(
  "/fetch-class/:id",
  authMiddleware(["SCHOOL", "clerk", "TEACHER"]),
  getStudentWithClassId
);
router.delete(
  "/delete/:id",
  authMiddleware(["SCHOOL", "clerk"]),
  deleteStudentWithId
);
router.patch(
  "/status/:id",
  authMiddleware(["SCHOOL", "clerk"]),
  updateStudentStatus
);

module.exports = router;
