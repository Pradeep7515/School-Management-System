const mongoose = require("mongoose");

const submissionSchema = new mongoose.Schema({
  assignment: {
    type: mongoose.Schema.ObjectId,
    ref: "Assignment",
    required: true,
  },
  student: {
    type: mongoose.Schema.ObjectId,
    ref: "Student",
    required: true,
  },
  textAnswer: { type: String },
  files: [{ type: String }],
  grade: { type: String },
  feedback: { type: String },
  gradedBy: { type: mongoose.Schema.ObjectId, ref: "Teacher" },
  gradedAt: { type: Date },
  submitAt: { type: Date, default: new Date() },
});

module.exports = mongoose.model("Submission", submissionSchema);
