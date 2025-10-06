const mongoose = require("mongoose");

const studentComplainSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.ObjectId,
    ref: "Student",
    required: true,
  },
  school: {
    type: mongoose.Schema.ObjectId,
    ref: "School",
    required: true,
  },
  title: { type: String, required: true },
  message: { type: String, required: true },
  complain_images: {
    type: [String], // array of filenames
    default: [],
  },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("StudentComplain", studentComplainSchema);
