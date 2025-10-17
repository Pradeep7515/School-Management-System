const mongoose = require("mongoose");

const multiExamSchema = new mongoose.Schema({
  school: { type: mongoose.Schema.Types.ObjectId, ref: "School" },
  class: { type: mongoose.Schema.Types.ObjectId, ref: "Class", required: true },
  standard: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Standard",
    required: true,
  },
  examType: {
    type: String,
    required: true,
  },
  exams: [
    {
      exam_date: { type: Date, required: true },
      subject: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Subject",
        required: true,
      },
      total_mark: { type: Number, required: true },
      pass_mark: { type: Number, required: true },
    },
  ],
  createdAt: { type: Date, default: new Date() },
});

module.exports = mongoose.model("MultiExam", multiExamSchema);
