const express = require("express");
const authMiddleware = require("../auth/auth");
const {
  createComplaint,
  getStudentComplaints,
  getMyComplaints,
  downloadComplaintFile,
} = require("../controllers/studentComplain.controller");

const router = express.Router();

router.post("/create", authMiddleware(["STUDENT", "TEACHER"]), createComplaint);
router.get(
  "/all",
  authMiddleware(["STUDENT", "TEACHER"]),
  getStudentComplaints
);
router.get("/mine", authMiddleware(["STUDENT", "PARENT"]), getMyComplaints);

// ✅ New download route
router.get(
  "/download/:filename",
  authMiddleware(["STUDENT", "PARENT", "TEACHER"]),
  downloadComplaintFile
);

module.exports = router;
