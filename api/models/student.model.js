const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema({
  school: {
    type: mongoose.Schema.ObjectId,
    ref: "School",
  },
  email: {
    type: String,
    required: true,
  },
  name: {
    type: String,
    required: true,
  },
  student_class: {
    type: mongoose.Schema.ObjectId,
    ref: "Class",
  },
  gender: {
    type: String,
    required: true,
  },
  guardian: {
    type: String,
    required: true,
  },
  guardian_phone: {
    type: String,
    required: true,
  },
  student_image: {
    type: String,
    required: true,
  },
  password: {
    type: String,
    required: true,
  },
  createAt: {
    type: Date,
    default: new Date(),
  },
});

// ✅ Use existing model if already compiled
module.exports =
  mongoose.models.Student || mongoose.model("Student", studentSchema);
