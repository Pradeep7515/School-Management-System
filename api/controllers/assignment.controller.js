const Assignment = require("../models/assignment.model");
const Submission = require("../models/submission.model");
const formidable = require("formidable");
const fs = require("fs");
const path = require("path");
const Student = require("../models/student.model");
const StudentAssignmentStatus = require("../models/studentAssignmentStatus.model");
require("dotenv").config();

// ----------------------
// Create Assignment
// ----------------------

module.exports = {
  createAssignment: async (req, res) => {
    try {
      const schoolId = req.user.schoolId;
      const { title, description, classId, subjectId, date, status } = req.body;
      const assignment = new Assignment({
        school: schoolId,
        class: classId,
        subject: subjectId,
        title,
        description,
        dueDate: date,
        status,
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

  checkStudentAssignmentStatus: async (req, res) => {
    try {
      const { assignmentId, studentId } = req.params;
      const { status } = req.body;

      if (!["completed", "pending"].includes(status)) {
        return res
          .status(400)
          .json({ success: false, message: "Invalid status value" });
      }

      // Check if record exists
      let record = await StudentAssignmentStatus.findOne({
        assignment: assignmentId,
        student: studentId,
      });

      if (!record) {
        record = new StudentAssignmentStatus({
          assignment: assignmentId,
          student: studentId,
          status,
          updatedByTeacher: true,
        });
      } else {
        record.status = status;
        record.updatedByTeacher = true;
      }

      await record.save();

      res.status(200).json({
        success: true,
        message: "Status updated successfully",
        data: record,
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({
        success: false,
        message: "Failed to update status",
        error: err.message,
      });
    }
  },

  updateAssignmentStatus: async (req, res) => {
    try {
      const id = req.params.id;
      const schoolId = req.user.schoolId;
      const { status } = req.body;

      if (!["completed", "pending"].includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid status value",
        });
      }

      const assignment = await Assignment.findOne({
        _id: id,
        school: schoolId,
      });

      if (!assignment) {
        return res.status(404).json({
          success: false,
          message: "Assignment not found",
        });
      }

      assignment.status = status;
      await assignment.save();

      res.status(200).json({
        success: true,
        message: `Assignment status updated to ${status}`,
        data: assignment,
      });
    } catch (error) {
      console.error("Error updating assignment status:", error);
      res.status(500).json({
        success: false,
        message: "Internal Server Error [Update Assignment Status]",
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
  getStudentWithClassId: async (req, res) => {
    try {
      const classId = req.params.id;
      console.log("ClassId received in backend:", classId);
      if (!classId) {
        return res
          .status(400)
          .json({ success: false, message: "Class ID is required" });
      }

      if (!mongoose.Types.ObjectId.isValid(classId)) {
        return res
          .status(400)
          .json({ success: false, message: "Invalid Class ID" });
      }

      const students = await Student.find({
        student_class: classId,
        school: req.user.schoolId,
      })
        .populate("student_class")
        .populate("parent");

      res.status(200).json({
        success: true,
        message: "Students fetched successfully",
        data: students,
      });
    } catch (error) {
      console.error("Error fetching students:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch students",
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
          student: req.user.studentId,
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
