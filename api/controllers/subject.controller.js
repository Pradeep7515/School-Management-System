const Subject = require("../models/subject.model.js");
const Exam = require("../models/examination.model.js");
const Schedule = require("../models/schedule.model.js");
module.exports = {
  getAllSubjects: async (req, res) => {
    try {
      const schoolId = req.user.schoolId;
      const allSubjects = await Subject.find({ school: schoolId });
      res.status(200).json({
        success: true,
        message: "Success in fetching all Subjects",
        data: allSubjects,
      });
    } catch (error) {
      console.log("Error fetching Subjects", error);
      res.status(500).json({
        success: false,
        message: "Internal Server Error [All fetched Subjects Data]",
      });
    }
  },

  createSubject: async (req, res) => {
    try {
      const newSubject = new Subject({
        school: req.user.schoolId,
        subject_name: req.body.subject_name,
        subject_codename: req.body.subject_codename,
        // attendee: req.body.attendee,
      });

      await newSubject.save();
      res.status(200).json({
        success: true,
        message: "Subject created successfully",
        newSubject,
      });
    } catch (err) {
      console.log(err);
      res.status(500).json({
        success: false,
        message: "Failed to create Subject",
      });
    }
  },

  updateSubjectWithId: async (req, res) => {
    try {
      let id = req.params.id;
      await Subject.findByIdAndUpdate({ _id: id }, { $set: { ...req.body } });
      const SubjectAfterUpdate = await Subject.findById({ _id: id });
      res.status(200).json({
        success: true,
        message: "Subject updated successfully",
        SubjectAfterUpdate,
      });
    } catch (err) {
      console.log("Error updating Subject", err);
      res.status(500).json({
        success: false,
        message: "Failed to update Subject",
      });
    }
  },

  deleteSubjectWithId: async (req, res) => {
    try {
      let id = req.params.id;
      let schoolId = req.user.schoolId;

      const SubjectExamCount = (
        await Exam.find({
          subject: id,
          school: schoolId,
        })
      ).length;
      const SubjectScheduleCount = (
        await Schedule.find({
          subject: id,
          school: schoolId,
        })
      ).length;
      if (SubjectExamCount === 0 && SubjectScheduleCount === 0) {
        await Subject.findByIdAndDelete({ _id: id, school: schoolId });
        return res.status(200).json({
          success: true,
          message: "Subject deleted successfully",
        });
      } else {
        res.status(409).json({
          success: false,
          message:
            "Subject cannot be deleted as it has already used in students, exams, or schedules",
        });
      }
    } catch (error) {
      console.log("Error deleting Subject", error);
      res.status(500).json({
        success: false,
        message: "Failed to delete Subject",
      });
    }
  },
};
