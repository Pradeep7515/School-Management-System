const express = require("express");
const authMiddleware = require("../auth/auth");

const {
  newExamination,
  updateExaminationWithId,
  deleteExaminationWithId,
  getAllExamination,
  getExaminationsByClass,
} = require("../controllers/examination.controller");
const {
  createStatusesForExamination,
  checkExamination,
  getSingleStudentExamination,
} = require("../controllers/examinationStatus.controller");
const {
  getStudentWithClassId,
} = require("../controllers/assignment.controller");

const router = express.Router();
router.post("/create", authMiddleware(["principal", "clerk"]), newExamination);
router.get("/all", authMiddleware(["principal", "clerk"]), getAllExamination);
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

router.post(
  "/mark/:classId/:examinationId",
  authMiddleware(["principal", "TEACHER"]),
  createStatusesForExamination
);
router.get(
  "/fetch-class/:id",
  authMiddleware(["principal", "TEACHER"]),
  getStudentWithClassId
);
router.get(
  "/check/:classId/:examinationId",
  authMiddleware(["principal", "TEACHER"]),
  checkExamination
);

router.get(
  "/fetch-student",
  authMiddleware(["principal", "PARENT", "STUDENT"]),
  getSingleStudentExamination
);

module.exports = router;
