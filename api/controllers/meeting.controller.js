import Meeting from "../models/meeting.model.js";
require("dotenv").config();

module.exports = {
  // ➕ Create Meeting
  createMeeting: async (req, res) => {
    try {
      const meeting = new Meeting(req.body);
      await meeting.save();
      res.json({ message: "Meeting scheduled successfully!", data: meeting });
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  },

  // 📖 Get All Meetings
  getMeetings: async (req, res) => {
    try {
      const meetings = await Meeting.find().sort({ date: 1 });
      res.json(meetings);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  },

  // ✏️ Update Meeting
  updateMeeting: async (req, res) => {
    try {
      const meeting = await Meeting.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
      });
      if (!meeting)
        return res.status(404).json({ message: "Meeting not found" });
      res.json({ message: "Meeting updated", data: meeting });
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  },

  // 🔄 Update Status Only
  updateMeetingStatus: async (req, res) => {
    try {
      const meeting = await Meeting.findByIdAndUpdate(
        req.params.id,
        { status: req.body.status },
        { new: true }
      );
      if (!meeting)
        return res.status(404).json({ message: "Meeting not found" });
      res.json({ message: "Meeting status updated", data: meeting });
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  },

  // ❌ Delete Meeting
  deleteMeeting: async (req, res) => {
    try {
      const meeting = await Meeting.findByIdAndDelete(req.params.id);
      if (!meeting)
        return res.status(404).json({ message: "Meeting not found" });
      res.json({ message: "Meeting deleted" });
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  },
};
