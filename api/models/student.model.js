const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema({
  school: {
    type: mongoose.Schema.ObjectId,
    ref: "School",
    required: true,
  },
  updated_by: {
    type: mongoose.Schema.ObjectId,
    ref: "Clerk",
    required: true,
  },
  student_id: {
    type: String,
    unique: true,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  first_name: {
    type: String,
    required: true,
  },
  last_name: {
    type: String,
    required: true,
  },
  dob: {
    type: Date,
    required: true,
  },
  standard: {
    type: mongoose.Schema.ObjectId,
    ref: "Standard",
    required: true,
  },
  student_class: {
    type: mongoose.Schema.ObjectId,
    ref: "Class",
    required: true,
  },
  age: {
    type: Number,
    required: true,
  },
  gender: {
    type: String,
    required: true,
  },
  parent: {
    type: mongoose.Schema.ObjectId,
    ref: "Parent",
    required: true,
  },
  address: {
    type: String,
    required: true,
  },
  phone: {
    type: String,
    required: true,
  },
  student_image: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    enum: ["active", "inactive"],
    default: "active",
  },
  password: {
    type: String,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Student", studentSchema);
