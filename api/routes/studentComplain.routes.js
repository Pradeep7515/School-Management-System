const express = require("express");
const authMiddleware = require("../auth/auth");
const {
  createComplaint,
  getStudentComplaints,
  getMyComplaints,
} = require("../controllers/studentComplain.controller");

const router = express.Router();

router.post("/create", authMiddleware(["STUDENT", "TEACHER"]), createComplaint);
router.get(
  "/all",
  authMiddleware(["STUDENT", "TEACHER"]),
  getStudentComplaints
);
router.get("/mine", authMiddleware(["STUDENT", "PARENT"]), getMyComplaints);

module.exports = router;
