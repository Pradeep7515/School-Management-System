const AssignmentStatus = require("../models/assignmentStatus.model");
const Student = require("../models/student.model");

// Create statuses for all students of a class when assignment is created
const createStatusesForAssignment = async (assignmentId, classId) => {
  try {
    const students = await Student.find({ student_class: classId });
    const statuses = students.map((s) => ({
      assignment: assignmentId,
      student: s._id,
      status: "pending",
    }));
    await AssignmentStatus.insertMany(statuses);
  } catch (err) {
    console.error("Error creating assignment statuses", err);
  }
};

// Get all statuses for a specific assignment
const getStatusesByAssignment = async (req, res) => {
  try {
    const { assignmentId } = req.params;
    const statuses = await AssignmentStatus.find({ assignment: assignmentId })
      .populate("student", "first_name last_name student_id")
      .populate("assignment", "title subject");

    res.status(200).json({
      success: true,
      message: "Fetched assignment statuses",
      data: statuses,
    });
  } catch (err) {
    console.error("Error fetching statuses", err);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

// Update single student status
const updateStudentStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const statusId = req.params.id;

    const updated = await AssignmentStatus.findByIdAndUpdate(
      statusId,
      {
        status,
        checkedBy: req.user.id,
        checkedAt: new Date(),
      },
      { new: true }
    );

    if (!updated) {
      return res
        .status(404)
        .json({ success: false, message: "Assignment status not found" });
    }

    res.status(200).json({
      success: true,
      message: "Student assignment status updated",
      data: updated,
    });
  } catch (err) {
    console.error("Error updating student status", err);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

module.exports = {
  createStatusesForAssignment,
  getStatusesByAssignment,
  updateStudentStatus,
};
