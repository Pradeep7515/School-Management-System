const Subject = require("../models/subject.model.js");
const Exam = require("../models/examination.model.js");
const Schedule = require("../models/schedule.model.js");
module.exports = {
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
      console.log("Error fetching Schedule with class error", error);
      res.status(500).json({
        success: false,
        message:
          "Internal Server Error [All fetched Schedules with class Data]",
      });
    }
  },

  createSchedule: async (req, res) => {
    try {
      const newSchedule = new Schedule({
        school: req.user.id,
        teacher: req.body.teacher,
        subject: req.body.subject,
        class: req.body.selectedClass,
        startTime: req.body.startTime,
        endTime: req.body.endTime,
      });

      await newSchedule.save();
      res.status(200).json({
        success: true,
        message: "Schedule created successfully",
        data: newSchedule,
      });
    } catch (err) {
      console.log(err);
      res.status(500).json({
        success: false,
        message: "Failed to create Schedule",
      });
    }
  },

  getScheduleWithId: async (req, res) => {
    try {
      const id = req.params.id;
      const schoolId = req.user.schoolId;
      const schedule = await Schedule.find({
        school: schoolId,
        _id: id,
      }).populate(["teacher", "subject"]);

      res.status(200).json({
        success: true,
        message: "Success in fetching Schedule",
        data: schedule,
      });
    } catch (error) {
      console.log("Error fetching Schedule with id error", error);
      res.status(500).json({
        success: false,
        message: "Internal Server Error [Fetched Schedule Data]",
      });
    }
  },

  updateScheduleWithId: async (req, res) => {
    try {
      let id = req.params.id;
      await Schedule.findByIdAndUpdate({ _id: id }, { $set: { ...req.body } });
      const scheduleAfterUpdate = await Schedule.findById({ _id: id });
      res.status(200).json({
        success: true,
        message: "Schedule updated successfully",
        data: scheduleAfterUpdate,
      });
    } catch (err) {
      console.log("Error updating Schedule", err);
      res.status(500).json({
        success: false,
        message: "Failed to update Schedule",
      });
    }
  },

  deleteScheduleWithId: async (req, res) => {
    try {
      let id = req.params.id;
      let schoolId = req.user.schoolId;

      await Schedule.findByIdAndDelete({ _id: id, school: schoolId });
      return res.status(200).json({
        success: true,
        message: "Schedule deleted successfully",
      });
    } catch (error) {
      console.log("Error deleting Schedule", error);
      res.status(500).json({
        success: false,
        message: "Failed to delete Schedule",
      });
    }
  },
};
