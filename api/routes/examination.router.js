const express = require("express");
const authMiddleware = require("../auth/auth");

const {
  newExamination,
  updateExaminationWithId,
  deleteExaminationWithId,
  getAllExamination,
  getExaminationsByClass,
} = require("../controllers/examination.controller");

const router = express.Router();
router.post(
  "/create",
  authMiddleware(["SCHOOL", "clerk", "principal"]),
  newExamination
);
router.get(
  "/all",
  authMiddleware(["SCHOOL", "clerk", "principal"]),
  getAllExamination
);
router.get(
  "/class/:id",
  authMiddleware([
    "SCHOOL",
    "TEACHER",
    "STUDENT",
    "clerk",
    "principal",
    "PARENT",
  ]),
  getExaminationsByClass
);
router.post(
  "/update/:id",
  authMiddleware(["SCHOOL", "clerk", "principal"]),
  updateExaminationWithId
);
router.delete(
  "/delete/:id",
  authMiddleware(["SCHOOL", "clerk", "principal"]),
  deleteExaminationWithId
);

module.exports = router;
