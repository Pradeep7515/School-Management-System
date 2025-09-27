const express = require("express");
const authMiddleware = require("../auth/auth");
const {
  createSubject,
  getAllSubjects,
  updateSubjectWithId,
  deleteSubjectWithId,
} = require("../controllers/subject.controller");

const router = express.Router();
router.post(
  "/create",
  authMiddleware(["SCHOOL", "clerk", "principal"]),
  createSubject
);
router.get(
  "/all",
  authMiddleware(["SCHOOL", "clerk", "principal", "TEACHER"]),
  getAllSubjects
);
router.patch(
  "/update/:id",
  authMiddleware(["SCHOOL", "clerk", "principal"]),
  updateSubjectWithId
);
router.delete(
  "/delete/:id",
  authMiddleware(["SCHOOL", "clerk", "principal"]),
  deleteSubjectWithId
);

module.exports = router;
