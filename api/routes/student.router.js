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
} = require("../controllers/student.controller");

const router = express.Router();
router.post("/register", authMiddleware(["SCHOOL"]), registerStudent);
router.get(
  "/all",
  authMiddleware(["SCHOOL", "STUDENT", "TEACHER"]),
  getStudentsWithQuery
);
router.post("/login", loginStudent);
router.patch("/update/:id", authMiddleware(["SCHOOL"]), updateStudent);
router.get("/fetch-single", authMiddleware(["STUDENT"]), getStudentOwnData);
router.get("/fetch/:id", authMiddleware(["SCHOOL"]), getStudentWithId);
router.delete("/delete/:id", authMiddleware(["SCHOOL"]), deleteStudentWithId);

module.exports = router;
