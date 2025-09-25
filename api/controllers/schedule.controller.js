const Schedule = require("../models/schedule.model.js");
const ClassModel = require("../models/class.model.js"); // assuming you have this
const Teacher = require("../models/teacher.model.js");
const Subject = require("../models/subject.model.js");

module.exports = {
  // Fetch schedules by class
  getScheduleWithClass: async (req, res) => {
    try {
      const classId = req.params.id;
      const schoolId = req.user.schoolId;

      const schedules = await Schedule.find({
        school: schoolId,
        class: classId,
      }).populate(["teacher", "subject"]);

      res.status(200).json({
        success: true,
        message: "Success in fetching all Schedules",
        data: schedules,
      });
    } catch (error) {
      console.error("Error fetching Schedule with class:", error);
      res.status(500).json({
        success: false,
        message:
          "Internal Server Error [All fetched Schedules with class Data]",
      });
    }
  },

  // Create new schedule
  createSchedule: async (req, res) => {
    try {
      const { teacher, subject, selectedClass, startTime, endTime } = req.body;
      const schoolId = req.user.schoolId;

      // Check for overlapping period
      const conflict = await Schedule.findOne({
        school: schoolId,
        class: selectedClass,
        $or: [
          { startTime: { $lt: new Date(endTime), $gte: new Date(startTime) } },
          { endTime: { $gt: new Date(startTime), $lte: new Date(endTime) } },
          {
            startTime: { $lte: new Date(startTime) },
            endTime: { $gte: new Date(endTime) },
          },
        ],
      });

      if (conflict) {
        return res.status(400).json({
          success: false,
          message: "This period overlaps with an existing scheduled period.",
        });
      }

      const newSchedule = new Schedule({
        school: schoolId,
        teacher,
        subject,
        class: selectedClass,
        startTime,
        endTime,
      });

      await newSchedule.save();
      res.status(200).json({
        success: true,
        message: "Schedule created successfully",
        data: newSchedule,
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({
        success: false,
        message: "Failed to create Schedule",
      });
    }
  },

  // Fetch schedule by ID
  getScheduleWithId: async (req, res) => {
    try {
      const { id } = req.params;
      const schoolId = req.user.schoolId;

      const schedule = await Schedule.findOne({ _id: id, school: schoolId });
      if (!schedule) {
        return res.status(404).json({
          success: false,
          message: "Schedule not found",
        });
      }

      res.status(200).json({
        success: true,
        message: "Success in fetching Schedule",
        data: schedule,
      });
    } catch (error) {
      console.error("Error fetching Schedule with id:", error);
      res.status(500).json({
        success: false,
        message: "Internal Server Error [Fetched Schedule Data]",
      });
    }
  },

  // Update schedule by ID
  updateScheduleWithId: async (req, res) => {
    try {
      const id = req.params.id;
      const { teacher, subject, selectedClass, startTime, endTime } = req.body;
      const schoolId = req.user.schoolId;

      // Check for overlapping period excluding current period
      const conflict = await Schedule.findOne({
        _id: { $ne: id },
        school: schoolId,
        class: selectedClass,
        $or: [
          { startTime: { $lt: new Date(endTime), $gte: new Date(startTime) } },
          { endTime: { $gt: new Date(startTime), $lte: new Date(endTime) } },
          {
            startTime: { $lte: new Date(startTime) },
            endTime: { $gte: new Date(endTime) },
          },
        ],
      });

      if (conflict) {
        return res.status(400).json({
          success: false,
          message: "This period overlaps with an existing scheduled period.",
        });
      }

      await Schedule.findByIdAndUpdate(id, {
        $set: { teacher, subject, class: selectedClass, startTime, endTime },
      });
      const updatedSchedule = await Schedule.findById(id);
      res.status(200).json({
        success: true,
        message: "Schedule updated successfully",
        data: updatedSchedule,
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({
        success: false,
        message: "Failed to update Schedule",
      });
    }
  },

  // Delete schedule
  deleteScheduleWithId: async (req, res) => {
    try {
      const { id } = req.params;
      const schoolId = req.user.schoolId;

      await Schedule.findOneAndDelete({ _id: id, school: schoolId });
      res.status(200).json({
        success: true,
        message: "Schedule deleted successfully",
      });
    } catch (error) {
      console.error("Error deleting Schedule:", error);
      res.status(500).json({
        success: false,
        message: "Failed to delete Schedule",
      });
    }
  },
};
