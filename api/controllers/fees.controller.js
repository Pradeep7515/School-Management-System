const Fees = require("../models/fees.model");
require("dotenv").config();

// ----------------------
// Create Assignment
// ----------------------

module.exports = {
  createFees: async (req, res) => {
    try {
      const schoolId = req.user.schoolId;
      const { amount, studentId } = req.body;

      const assignment = new Fees({
        school: schoolId,
        student_id: studentId,
        amount,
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
  // Get Fees
  // ----------------------

  getAllFees: async (req, res) => {
    try {
      const schoolId = req.user.schoolId;
      const assignments = await Fees.find({ school: schoolId }).populate(
        "student_id"
      );
      res.status(200).json({
        success: true,
        message: "Fees fetched successfully",
        data: assignments,
      });
    } catch (error) {
      console.log(error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch fees",
      });
    }
  },

  // Get fees by class
  getStudentfeesOwnData: async (req, res) => {
    try {
      const schoolId = req.user.schoolId;
      let studentId;
      if (req.user.role === "PARENT") {
        studentId = req.user.studentId;
      } else {
        studentId = req.user.id;
      }
      const assignments = await Fees.find({
        student_id: studentId,
        school: schoolId,
      }).populate("student_id");
      res.status(200).json({
        success: true,
        message: "Fees fetched successfully",
        data: assignments,
      });
    } catch (error) {
      console.log(error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch fees",
      });
    }
  },
};
