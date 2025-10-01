const mongoose = require("mongoose");

const guardianSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
  },
  relation: {
    type: String,
    required: true,
  },
  phone: {
    type: String,
  },
  password: {
    type: String,
  },
  confirm_password: {
    type: String,
  },
  approved: {
    type: Boolean,
  },
});

const parentSchema = new mongoose.Schema({
  school: {
    type: mongoose.Schema.ObjectId,
    ref: "School",
    required: true, // optional, depends if all parents must be linked
  },
  guardians: {
    type: [guardianSchema],
    required: true,
    validate: [arrayLimit, "{PATH} must have at least one guardian"],
  },
  students: [
    {
      type: mongoose.Schema.ObjectId,
      ref: "Student", // reference to Student collection
    },
  ],
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

function arrayLimit(val) {
  return val.length > 0;
}

module.exports = mongoose.model("Parent", parentSchema);
