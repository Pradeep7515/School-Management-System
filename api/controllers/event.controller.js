const Event = require("../models/event.model.js");

module.exports = {
  createEvent: async (req, res) => {
    try {
      const schoolId = req.user.schoolId;
      const { date, time, ...rest } = req.body;

      const event = new Event({
        school: schoolId,
        date: new Date(date),
        time,
        ...rest,
      });

      const savedEvent = await event.save();
      res.status(200).json({
        success: true,
        message: "Event created successfully",
        data: savedEvent,
      });
    } catch (error) {
      console.error("CREATE EVENT ERROR:", error);
      res.status(500).json({
        success: false,
        message: "Failed to create event",
        error: error.message,
      });
    }
  },

  getEvents: async (req, res) => {
    try {
      const events = await Event.find();
      res.status(200).json({
        success: true,
        message: "Events fetched successfully",
        data: events,
      });
    } catch (error) {
      res
        .status(500)
        .json({ success: false, message: "Failed to fetch events" });
    }
  },

  updateEvent: async (req, res) => {
    try {
      const updated = await Event.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
      });
      if (!updated)
        return res
          .status(404)
          .json({ success: false, message: "Event not found" });
      res.status(200).json({
        success: true,
        message: "Event updated successfully",
        data: updated,
      });
    } catch (error) {
      res
        .status(500)
        .json({ success: false, message: "Failed to update event" });
    }
  },

  deleteEvent: async (req, res) => {
    try {
      const deleted = await Event.findByIdAndDelete(req.params.id);
      if (!deleted)
        return res
          .status(404)
          .json({ success: false, message: "Event not found" });
      res
        .status(200)
        .json({ success: true, message: "Event deleted successfully" });
    } catch (error) {
      res
        .status(500)
        .json({ success: false, message: "Failed to delete event" });
    }
  },
};
