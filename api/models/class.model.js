const mongoose = require("mongoose");

const classSchema = new mongoose.Schema({
  school: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "School",
  },
  class_standard: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Standard",
  },
  class_section: {
    type: String,
    required: true,
  },
  attendee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Teacher",
  },
  createAt: {
    type: Date,
    default: new Date(),
  },
});

module.exports = mongoose.model("Class", classSchema);
