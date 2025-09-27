const express = require("express");
const authMiddleware = require("../auth/auth");
const {
  createMeeting,
  getMeetings,
  getMeetingById,
  updateMeeting,
  deleteMeeting,
  updateMeetingStatus,
} = require("../controllers/meeting.controller.js");

const router = express.Router();

router.post(
  "/",
  authMiddleware(["SCHOOL", "clerk", "principal"]),
  createMeeting
);
router.get(
  "/all",
  authMiddleware(["SCHOOL", "clerk", "principal", "STUDENT"]),
  getMeetings
);
router.get(
  "/:id",
  authMiddleware(["SCHOOL", "clerk", "principal", "STUDENT"]),
  getMeetingById
);
router.patch(
  "/:id",
  authMiddleware(["SCHOOL", "clerk", "principal"]),
  updateMeeting
);
router.delete(
  "/:id",
  authMiddleware(["SCHOOL", "clerk", "principal"]),
  deleteMeeting
);
router.patch(
  "/status/:id",
  authMiddleware(["SCHOOL", "clerk", "principal"]),
  updateMeetingStatus
);

module.exports = router;
