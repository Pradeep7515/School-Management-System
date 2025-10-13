const express = require("express");
const authMiddleware = require("../auth/auth");
const {
  createAssignment,
  getAssignmentsByClass,
  getAllAssignments,
  updateAssignmentWithId,
  deleteAssignmentWithId,

  getStudentWithClassId,
  downloadAssignmentFile,
} = require("../controllers/assignment.controller");
const {
  createStatusesForAssignment,
  checkAssignment,
  getSingleStudentAssignment,
} = require("../controllers/assignmentStatus.controller");

const router = express.Router();

router.post("/create", authMiddleware(["SCHOOL", "TEACHER"]), createAssignment);
router.get(
  "/class/:id",
  authMiddleware(["SCHOOL", "TEACHER", "STUDENT", "PARENT"]),
  getAssignmentsByClass
);
router.get(
  "/all",
  authMiddleware(["SCHOOL", "TEACHER", "STUDENT"]),
  getAllAssignments
);
// router.patch(
//   "/status/:id",
//   authMiddleware(["SCHOOL", "principal", "TEACHER"]),
//   updateAssignmentStatus
// );
router.post(
  "/update/:id",
  authMiddleware(["SCHOOL", "TEACHER"]),
  updateAssignmentWithId
);

router.delete(
  "/delete/:id",
  authMiddleware(["SCHOOL", "TEACHER"]),
  deleteAssignmentWithId
);

router.post(
  "/mark/:classId/:assignmentId",
  authMiddleware(["SCHOOL", "TEACHER"]),
  createStatusesForAssignment
);
router.get(
  "/fetch-class/:id",
  authMiddleware(["SCHOOL", "TEACHER"]),
  getStudentWithClassId
);
router.get(
  "/check/:classId/:assignmentId",
  authMiddleware(["SCHOOL", "TEACHER"]),
  checkAssignment
);

router.get(
  "/fetch-student",
  authMiddleware(["SCHOOL", "PARENT", "STUDENT", "TEACHER"]),
  getSingleStudentAssignment
);
router.get(
  "/download/:filename",
  authMiddleware(["STUDENT", "PARENT", "TEACHER"]),
  downloadAssignmentFile
);

module.exports = router;
