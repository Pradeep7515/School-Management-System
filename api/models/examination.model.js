const mongoose = require("mongoose");

const examinationSchema = new mongoose.Schema({
  school: {
    type: mongoose.Schema.ObjectId,
    ref: "School",
  },
  examDate: {
    type: Date,
    required: true,
  },
  subject: {
    type: mongoose.Schema.ObjectId,
    ref: "Subject",
  },
  examtype: { type: String, required: true },
  class: {
    type: mongoose.Schema.ObjectId,
    ref: "Class",
  },
  total_mark: { type: Number, required: true },
  pass_mark: { type: Number, required: true },

  createAt: {
    type: Date,
    default: new Date(),
  },
});

module.exports = mongoose.model("Examination", examinationSchema);
