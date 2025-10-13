const Assignment = require("../models/assignment.model");
const Submission = require("../models/submission.model");
const formidable = require("formidable");
const fs = require("fs");
const path = require("path");
const Student = require("../models/student.model");
require("dotenv").config();

// ----------------------
// Create Assignment
// ----------------------

module.exports = {
  // createAssignment: async (req, res) => {
  //   try {
  //     const schoolId = req.user.schoolId;
  //     const { title, description, classId, subjectId, date } = req.body;
  //     const assignment = new Assignment({
  //       school: schoolId,
  //       class: classId,
  //       subject: subjectId,
  //       title,
  //       description,
  //       dueDate: date,
  //     });
  //     await assignment.save();
  //     res.status(201).json({
  //       success: true,
  //       data: assignment,
  //       message: "Assignment created successfully",
  //     });
  //   } catch (err) {
  //     res.status(500).json({ success: false, message: err.message });
  //   }
  // },

  // ----------------------
  // Get Assignments
  // ----------------------

  createAssignment: async (req, res) => {
    try {
      const form = new formidable.IncomingForm({ multiples: true });
      form.parse(req, async (err, fields, files) => {
        if (err) {
          return res
            .status(400)
            .json({ success: false, message: "Error parsing form data" });
        }

        let uploadedFiles = [];

        const incoming = files.file || files.files;
        if (incoming) {
          const fileArray = Array.isArray(incoming) ? incoming : [incoming];
          const uploadDir = path.join(
            __dirname,
            "../../frontend/public/images/uploaded/assignment"
          );
          if (!fs.existsSync(uploadDir))
            fs.mkdirSync(uploadDir, { recursive: true });

          fileArray.forEach((file) => {
            const originalFilename = (file.originalFilename || "upload")
              .toString()
              .replace(/\s+/g, "_");
            const newPath = path.join(uploadDir, originalFilename);
            fs.writeFileSync(newPath, fs.readFileSync(file.filepath));
            uploadedFiles.push(originalFilename);
          });
        }

        const newAssignment = new Assignment({
          school: req.user.schoolId,
          class: Array.isArray(fields.class) ? fields.class[0] : fields.class,
          subject: Array.isArray(fields.subject)
            ? fields.subject[0]
            : fields.subject,
          title: Array.isArray(fields.title) ? fields.title[0] : fields.title,
          description: Array.isArray(fields.description)
            ? fields.description[0]
            : fields.description,
          dueDate: Array.isArray(fields.date) ? fields.date[0] : fields.date,
          assignment_images: uploadedFiles,
        });
        await newAssignment.save();
        res.status(201).json({
          success: true,
          message: "Assignment created successfully",
          data: newAssignment,
        });
      });
    } catch (error) {
      console.log(error);
      res.status(500).json({
        success: false,
        message: "Failed to create assignment",
      });
    }
  },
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

  // checkStudentAssignmentStatus: async (req, res) => {
  //   try {
  //     const { assignmentId, studentId } = req.params;
  //     const { status } = req.body;

  //     if (!["completed", "pending"].includes(status)) {
  //       return res
  //         .status(400)
  //         .json({ success: false, message: "Invalid status value" });
  //     }

  //     // Check if record exists
  //     let record = await StudentAssignmentStatus.findOne({
  //       assignment: assignmentId,
  //       student: studentId,
  //     });

  //     if (!record) {
  //       record = new StudentAssignmentStatus({
  //         assignment: assignmentId,
  //         student: studentId,
  //         status,
  //         updatedByTeacher: true,
  //       });
  //     } else {
  //       record.status = status;
  //       record.updatedByTeacher = true;
  //     }

  //     await record.save();

  //     res.status(200).json({
  //       success: true,
  //       message: "Status updated successfully",
  //       data: record,
  //     });
  //   } catch (err) {
  //     console.error(err);
  //     res.status(500).json({
  //       success: false,
  //       message: "Failed to update status",
  //       error: err.message,
  //     });
  //   }
  // },

  // updateAssignmentStatus: async (req, res) => {
  //   try {
  //     const id = req.params.id;
  //     const schoolId = req.user.schoolId;
  //     const { status } = req.body;

  //     if (!["completed", "pending"].includes(status)) {
  //       return res.status(400).json({
  //         success: false,
  //         message: "Invalid status value",
  //       });
  //     }

  //     const assignment = await Assignment.findOne({
  //       _id: id,
  //       school: schoolId,
  //     });

  //     if (!assignment) {
  //       return res.status(404).json({
  //         success: false,
  //         message: "Assignment not found",
  //       });
  //     }

  //     assignment.status = status;
  //     await assignment.save();

  //     res.status(200).json({
  //       success: true,
  //       message: `Assignment status updated to ${status}`,
  //       data: assignment,
  //     });
  //   } catch (error) {
  //     console.error("Error updating assignment status:", error);
  //     res.status(500).json({
  //       success: false,
  //       message: "Internal Server Error [Update Assignment Status]",
  //     });
  //   }
  // },

  updateAssignmentWithId: async (req, res) => {
    try {
      const schoolId = req.user.schoolId;
      const assignmentId = req.params.id;
      const {
        title,
        description,
        class: classValue,
        subject: subjectValue,
        date,
      } = req.body;
      await Assignment.findOneAndUpdate(
        { _id: assignmentId, school: schoolId },
        {
          $set: {
            title,
            description,
            class: classValue,
            subject: subjectValue,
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

  // ✅ Serve file download (optional API endpoint)
  downloadAssignmentFile: async (req, res) => {
    try {
      const { filename } = req.params;
      const filePath = path.join(
        __dirname,
        "../../frontend/public/images/uploaded/assignment",
        filename
      );

      if (!fs.existsSync(filePath)) {
        return res.status(404).json({
          success: false,
          message: "File not found",
        });
      }

      // Let Express set content headers based on file extension and prompt download
      res.download(filePath);
    } catch (error) {
      console.error("❌ File download error:", error);
      res
        .status(500)
        .json({ success: false, message: "Error downloading the file" });
    }
  },
};
