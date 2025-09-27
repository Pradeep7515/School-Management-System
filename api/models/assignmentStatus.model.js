const mongoose = require("mongoose");
const Schema = mongoose.Schema;

// AssignmentStatus schema
const assignmentStatusSchema = new Schema(
  {
    assignment: {
      type: Schema.Types.ObjectId,
      ref: "Assignment",
      required: true,
    },
    student: {
      type: Schema.Types.ObjectId,
      ref: "Student",
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "completed"],
      default: "pending",
    },
    checkedBy: {
      type: Schema.Types.ObjectId,
      ref: "Teacher",
    },
    checkedAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

const AssignmentStatus = mongoose.model(
  "AssignmentStatus",
  assignmentStatusSchema
);

module.exports = AssignmentStatus;
