const express = require("express");
const router = express.Router();
router.post("/", createMeeting); // Create new meeting
router.get("/", getMeetings); // Get all meetings
router.patch("/:id", updateMeeting); // Update meeting
router.patch("/:id/status", updateMeetingStatus); // Update status only
router.delete("/:id", deleteMeeting); // Delete meeting

module.exports = router;
