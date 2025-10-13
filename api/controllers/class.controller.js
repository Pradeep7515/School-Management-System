const Class = require("../models/class.model.js");
const Student = require("../models/student.model.js");
const Exam = require("../models/examination.model.js");
const Schedule = require("../models/schedule.model.js");
module.exports = {
  getAllClasses: async (req, res) => {
    try {
      // In your controller
      const query = req.query || {};
      const filterQuery = { school: req.user.schoolId };

      if (query.class_standard) {
        filterQuery.class_standard = {
          $regex: query.class_standard,
          $options: "i",
        };
        // Case-insensitive match
      }

      const allClasses = await Class.find(filterQuery).populate(
        "class_standard"
      );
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
      })
        .populate("attendee")
        .populate("class_standard");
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
      })
        .populate("attendee")
        .populate("class_standard");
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
      const section = await Class.findOne({
        school: req.user.schoolId,
        class_standard: req.body.class_standard,
        class_section: req.body.class_section,
      });
      if (section) {
        return res.status(409).json({
          success: false,
          message: "Class already exists",
        });
      }
      const newClass = new Class({
        school: req.user.schoolId,
        class_standard: req.body.class_standard,
        class_section: req.body.class_section.toUpperCase(),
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

  getClassesWithCounts: async (req, res) => {
    try {
      const schoolId = req.user.schoolId;
      const classes = await Class.find({ school: schoolId });

      const result = await Promise.all(
        classes.map(async (cls) => {
          const count = await Student.countDocuments({
            student_class: cls._id,
          });
          return {
            _id: cls._id,
            class_standard: cls.class_standard,
            class_section: cls.class_section,
            studentCount: count,
            isFull: count >= 3,
          };
        })
      );

      res.status(200).json({ success: true, data: result });
    } catch (error) {
      console.error("Error in getClassesWithCounts:", error);
      res
        .status(500)
        .json({ success: false, message: "Failed to fetch classes" });
    }
  },
};
