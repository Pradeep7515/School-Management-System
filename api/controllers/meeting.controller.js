const Meeting = require("../models/meeting.model.js");

module.exports = {
  createMeeting: async (req, res) => {
    try {
      const schoolId = req.user.schoolId;
      const { date, start_time, end_time, ...rest } = req.body;

      // Combine date + time into proper ISO strings
      const startDateTime = new Date(`${date}T${start_time}`);
      const endDateTime = new Date(`${date}T${end_time}`);

      const meeting = new Meeting({
        school: schoolId,
        ...rest,
        date: new Date(date),
        start_time: startDateTime,
        end_time: endDateTime,
      });

      const savedMeeting = await meeting.save();
      res.status(200).json({
        success: true,
        message: "Meeting created successfully",
        data: savedMeeting,
      });
    } catch (error) {
      console.error("CREATE MEETING ERROR:", error);
      res.status(500).json({
        success: false,
        message: "Failed to create meeting",
        error: error.message,
      });
    }
  },

  getMeetings: async (req, res) => {
    try {
      const query = Object.fromEntries(Object.entries(req.query || {}));
      let filter = {};
      if (query.status) filter.status = query.status;
      if (query.meeting_type) filter.meeting_type = query.meeting_type;

      const meetings = await Meeting.find(filter);
      res.status(200).json({
        success: true,
        message: "Meetings fetched successfully",
        data: meetings,
      });
    } catch (error) {
      console.error(error);
      res
        .status(500)
        .json({ success: false, message: "Failed to fetch meetings" });
    }
  },

  getMeetingById: async (req, res) => {
    try {
      const schoolId = req.user.schoolId;
      const allMeetings = await Meeting.find({
        school: schoolId,
        meeting_type: { $in: ["Teacher", "Parent-Teacher"] },
      });
      res.status(200).json({
        success: true,
        message: "Success in fetching all Meetings",
        data: allMeetings,
      });
    } catch (error) {
      console.log("Error fetching Meetings", error);
      res.status(500).json({
        success: false,
        message: "Internal Server Error [All fetched Meetings Data]",
      });
    }
  },

  updateMeetingStatus: async (req, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body || {};

      // Fetch existing meeting first
      const existing = await Meeting.findById(id);
      if (!existing) {
        return res
          .status(404)
          .json({ success: false, message: "Meeting not found" });
      }

      const validStatuses = ["Scheduled", "Completed", "Cancelled"];

      // If an explicit status is provided, validate and apply it
      if (typeof status !== "undefined") {
        if (!validStatuses.includes(status)) {
          return res.status(400).json({
            success: false,
            message: "Invalid status value",
          });
        }

        const updated = await Meeting.findByIdAndUpdate(
          id,
          { status },
          { new: true }
        );

        return res.status(200).json({
          success: true,
          message: "Meeting status updated successfully",
          data: updated,
        });
      }

      // No explicit status provided: auto-compute
      const now = new Date();
      let computedStatus = existing.status; // default to current

      if (existing.status !== "Cancelled") {
        if (existing.end_time instanceof Date && existing.end_time < now) {
          computedStatus = "Completed";
        } else {
          computedStatus = "Scheduled";
        }
      }

      // If no change is needed, return existing
      if (computedStatus === existing.status) {
        return res.status(200).json({
          success: true,
          message: "Meeting status is up-to-date",
          data: existing,
        });
      }

      const meeting = await Meeting.findByIdAndUpdate(
        id,
        { status: computedStatus },
        { new: true }
      );

      return res.status(200).json({
        success: true,
        message: "Meeting status updated automatically",
        data: meeting,
      });
    } catch (error) {
      console.log("Error updating Meeting status", error);
      res
        .status(500)
        .json({ success: false, message: "Failed to update Meeting status" });
    }
  },

  updateMeeting: async (req, res) => {
    try {
      const { date, start_time, end_time, ...rest } = req.body;

      const meeting = await Meeting.findById(req.params.id);
      if (!meeting)
        return res
          .status(404)
          .json({ success: false, message: "Meeting not found" });

      const updateData = { ...rest };

      // Use new date or existing meeting date
      const meetingDate = date || meeting.date?.toISOString().split("T")[0];

      if (meetingDate && start_time) {
        updateData.start_time = new Date(`${meetingDate}T${start_time}`);
      }

      if (meetingDate && end_time) {
        updateData.end_time = new Date(`${meetingDate}T${end_time}`);
      }

      if (date) {
        updateData.date = new Date(date);
      }

      const updatedMeeting = await Meeting.findByIdAndUpdate(
        req.params.id,
        updateData,
        { new: true }
      );

      res.status(200).json({
        success: true,
        message: "Meeting updated successfully",
        data: updatedMeeting,
      });
    } catch (error) {
      console.error("UPDATE MEETING ERROR:", error);
      res.status(500).json({
        success: false,
        message: "Failed to update meeting",
        error: error.message,
      });
    }
  },

  deleteMeeting: async (req, res) => {
    try {
      const meeting = await Meeting.findByIdAndDelete(req.params.id);
      if (!meeting)
        return res
          .status(404)
          .json({ success: false, message: "Meeting not found" });

      res
        .status(200)
        .json({ success: true, message: "Meeting deleted successfully" });
    } catch (error) {
      res
        .status(500)
        .json({ success: false, message: "Failed to delete meeting" });
    }
  },
};
