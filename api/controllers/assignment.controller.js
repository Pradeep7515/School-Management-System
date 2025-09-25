const Assignment = require("../models/assignment.model");
const Submission = require("../models/submission.model");
const formidable = require("formidable");
const fs = require("fs");
const path = require("path");
  require("dotenv").config();

// ----------------------
// Create Assignment
// ----------------------

module.exports = {
  createAssignment: async (req, res) => {
    try {
      const schoolId = req.user.schoolId;
      const { title, description, classId, subjectId, date } = req.body;
      const assignment = new Assignment({
        school: schoolId,
        class: classId,
        subject: subjectId,
        title,
        description,
        dueDate: date,
      });
      await assignment.save();
      res.status(201).json({
        success: true,
        data: assignment,
        message: "Assignment created successfully",
      });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  },

  // ----------------------
  // Get Assignments
  // ----------------------

  getAllAssignments: async (req, res) => {
    try {
      const schoolId = req.user.schoolId;
      const assignments = await Assignment.find({ school: schoolId });
      res.status(200).json({
        success: true,
        message: "Assignments fetched successfully",
        data: assignments,
      });
    } catch (error) {
      console.log(error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch assignments",
      });
    }
  },

  // Get assignments by class
  getAssignmentsByClass: async (req, res) => {
    try {
      const schoolId = req.user.schoolId;
      const classId = req.params.id;
      const assignments = await Assignment.find({
        class: classId,
        school: schoolId,
      })
        .populate("subject")
        .populate("class");
      res.status(200).json({
        success: true,
        message: "Assignments fetched successfully",
        data: assignments,
      });
    } catch (error) {
      console.log(error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch assignments",
      });
    }
  },

  updateAssignmentWithId: async (req, res) => {
    try {
      const schoolId = req.user.schoolId;
      const assignmentId = req.params.id;
      const { title, description, classId, subjectId, date } = req.body;
      await Assignment.findOneAndUpdate(
        { _id: assignmentId, school: schoolId },
        {
          $set: {
            title,
            description,
            class: classId,
            subject: subjectId,
            dueDate: date,
          },
        }
      );
      res.status(200).json({
        success: true,
        message: "Assignment updated successfully",
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Failed to update assignment",
      });
    }
  },

  deleteAssignmentWithId: async (req, res) => {
    try {
      const schoolId = req.user.schoolId;
      const assignmentId = req.params.id;
      await Assignment.findOneAndDelete({
        _id: assignmentId,
        school: schoolId,
      });
      res.status(200).json({
        success: true,
        message: "Assignment deleted successfully",
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Failed to delete assignment",
      });
    }
  },
  // ----------------------
  // Student Submit Assignment
  // ----------------------
  submitAssignment: async (req, res) => {
    try {
      const form = new formidable.IncomingForm();
      form.parse(req, async (err, fields, files) => {
        if (err)
          return res
            .status(400)
            .json({ success: false, message: "Invalid form data" });

        let uploadedFiles = [];
        if (files.file) {
          const file = files.file;
          const newPath = path.join(
            __dirname,
            process.env.SUBMISSION_FILE_PATH,
            file.originalFilename.replace(" ", "_")
          );
          fs.copyFileSync(file.filepath, newPath);
          uploadedFiles.push(file.originalFilename.replace(" ", "_"));
        }

        const submission = new Submission({
          assignment: fields.assignmentId[0],
          student: req.user.id,
          textAnswer: fields.textAnswer[0],
          files: uploadedFiles,
        });

        const savedSubmission = await submission.save();
        res.status(200).json({
          success: true,
          data: savedSubmission,
          message: "Homework submitted successfully",
        });
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({
        success: false,
        message: "Internal Server Error [Submit Assignment]",
      });
    }
  },

  // ----------------------
  // Grade Submission
  // ----------------------
  gradeSubmission: async (req, res) => {
    try {
      const { grade, feedback } = req.body;
      const submission = await Submission.findByIdAndUpdate(
        req.params.id,
        { grade, feedback, gradedBy: req.user.id, gradedAt: new Date() },
        { new: true }
      );
      res.status(200).json({
        success: true,
        data: submission,
        message: "Submission graded successfully",
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({
        success: false,
        message: "Internal Server Error [Grade Submission]",
      });
    }
  },
};
