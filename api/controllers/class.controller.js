const Class = require("../models/class.model.js");
const Student = require("../models/student.model.js");
const Exam = require("../models/examination.model.js");
const Schedule = require("../models/schedule.model.js");
module.exports = {
  getAllClasses: async (req, res) => {
    try {
      const schoolId = req.user.schoolId;
      const allClasses = await Class.find({ school: schoolId });
      res.status(200).json({
        success: true,
        message: "Success in fetching all classes",
        data: allClasses,
      });
    } catch (error) {
      console.log("Error fetching classes", error);
      res.status(500).json({
        success: false,
        message: "Internal Server Error [All fetched Classes Data]",
      });
    }
  },

  getSingleClass: async (req, res) => {
    try {
      const schoolId = req.user.schoolId;
      const classId = req.params.id;
      const allClasses = await Class.findOne({
        school: schoolId,
        _id: classId,
      }).populate("attendee");
      res.status(200).json({
        success: true,
        message: "Success in fetching single class",
        data: allClasses,
      });
    } catch (error) {
      console.log("Error fetching classes", error);
      res.status(500).json({
        success: false,
        message: "Internal Server Error [Single fetched Classes Data]",
      });
    }
  },

  getAttendeeClass: async (req, res) => {
    try {
      const schoolId = req.user.schoolId;
      const attendeeId = req.user.id;
      const Classes = await Class.find({
        school: schoolId,
        attendee: attendeeId,
      }).populate("attendee");
      res.status(200).json({
        success: true,
        message: "Success in fetching attendee class",
        data: Classes,
      });
    } catch (error) {
      console.log("Error fetching classes", error);
      res.status(500).json({
        success: false,
        message: "Internal Server Error [Attendee fetched Classes Data]",
      });
    }
  },

  createClass: async (req, res) => {
    try {
      const newClass = new Class({
        school: req.user.id,
        class_text: req.body.class_text,
        class_num: req.body.class_num,
        // attendee: req.body.attendee,
      });

      await newClass.save();
      res.status(200).json({
        success: true,
        message: "Class created successfully",
        newClass,
      });
    } catch (err) {
      console.log(err);
      res.status(500).json({
        success: false,
        message: "Failed to create class",
      });
    }
  },

  updateCalssWithId: async (req, res) => {
    try {
      let id = req.params.id;
      await Class.findByIdAndUpdate({ _id: id }, { $set: { ...req.body } });
      const classAfterUpdate = await Class.findById({ _id: id });
      res.status(200).json({
        success: true,
        message: "Class updated successfully",
        classAfterUpdate,
      });
    } catch (err) {
      console.log("Error updating class", err);
      res.status(500).json({
        success: false,
        message: "Failed to update class",
      });
    }
  },

  deleteClassWithId: async (req, res) => {
    try {
      let id = req.params.id;
      let schoolId = req.user.schoolId;
      const classStudentCount = (
        await Student.find({
          student_class: id,
          school: schoolId,
        })
      ).length;

      const classExamCount = (
        await Exam.find({
          class: id,
          school: schoolId,
        })
      ).length;
      const classScheduleCount = (
        await Schedule.find({
          class: id,
          school: schoolId,
        })
      ).length;
      if (
        classStudentCount === 0 &&
        classExamCount === 0 &&
        classScheduleCount === 0
      ) {
        await Class.findByIdAndDelete({ _id: id, school: schoolId });
        return res.status(200).json({
          success: true,
          message: "Class deleted successfully",
        });
      } else {
        res.status(409).json({
          success: false,
          message:
            "Class cannot be deleted as it has already used in students, exams, or schedules",
        });
      }
    } catch (error) {
      console.log("Error deleting class", error);
      res.status(500).json({
        success: false,
        message: "Failed to delete class",
      });
    }
  },
};
