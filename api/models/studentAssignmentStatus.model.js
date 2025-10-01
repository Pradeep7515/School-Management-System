const mongoose = require("mongoose");

const studentAssignmentStatusSchema = new mongoose.Schema({
  school: {
    type: mongoose.Schema.ObjectId,
    ref: "School",
  },
  student: {
    type: mongoose.Schema.ObjectId,
    ref: "Student",
  },
  class: {
    type: mongoose.Schema.ObjectId,
    ref: "Class",
  },
  assignment: {
    type: mongoose.Schema.ObjectId,
    ref: "Assignment",
  },

  status: {
    type: String,
    enum: ["Pending", "Completed"],
    default: "Pending",
  },
  updatedByTeacher: { type: mongoose.Schema.ObjectId, ref: "Teacher" },
  createAt: {
    type: Date,
    default: new Date(),
  },
});

module.exports = mongoose.model(
  "StudentAssignmentStatus",
  studentAssignmentStatusSchema
);
