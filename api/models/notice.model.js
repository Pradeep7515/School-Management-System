const mongoose = require("mongoose");

const noticeSchema = new mongoose.Schema({
  school: {
    type: mongoose.Schema.ObjectId,
    ref: "School",
  },
  title: {
    type: String,
    required: true,
  },
  message: {
    type: String,
    required: true,
  },
  audience: {
    type: String,
    enum: ["student", "teacher", "parent"],
    required: true,
  },
  standard: {
    type: mongoose.Schema.ObjectId,
    ref: "Standard",
    default: null,
  },
  createAt: {
    type: Date,
    default: new Date(),
  },
});

module.exports = mongoose.model("Notice", noticeSchema);
