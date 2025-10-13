const mongoose = require("mongoose");

const teacherSchema = new mongoose.Schema({
  school: {
    type: mongoose.Schema.Types.ObjectId,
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
  qualification: {
    type: String,
    required: true,
  },
  age: {
    type: String,
    required: true,
  },
  gender: {
    type: String,
    required: true,
  },

  teacher_image: {
    type: String,
    required: true,
  },
  password: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    enum: ["active", "inactive"],
    default: "active",
  },
  proxy_teacher: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Teacher", // references another teacher
    default: null,
  },
  subjects: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: "Subject", // references subjects taught by the teacher
    default: [],
  }],
  createAt: {
    type: Date,
    default: new Date(),
  },
});

module.exports = mongoose.model("Teacher", teacherSchema);
