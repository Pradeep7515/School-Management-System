const mongoose = require("mongoose");

const assignmentSchema = new mongoose.Schema({
  school: { type: mongoose.Schema.Types.ObjectId, ref: "School" },
  class: { type: mongoose.Schema.Types.ObjectId, ref: "Class", required: true },
  subject: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Subject",
    required: true,
  },
  title: { type: String, required: true },
  description: { type: String },
  dueDate: { type: Date, required: true },
  assignment_images: {
    type: [String], // array of filenames
    default: [],
  },
  createAt: { type: Date, default: new Date() },
});

module.exports = mongoose.model("Assignment", assignmentSchema);
