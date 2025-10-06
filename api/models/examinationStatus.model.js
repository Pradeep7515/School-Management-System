const mongoose = require("mongoose");

const examinationStatusSchema = new mongoose.Schema({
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
  examination: {
    type: mongoose.Schema.ObjectId,
    ref: "Examination",
  },

  mark: { type: Number, required: true },
  updatedByTeacher: { type: mongoose.Schema.ObjectId, ref: "Teacher" },
  createAt: {
    type: Date,
    default: new Date(),
  },
});

module.exports = mongoose.model("ExaminationStatus", examinationStatusSchema);
