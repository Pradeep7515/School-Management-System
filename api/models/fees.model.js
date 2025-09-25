const mongoose = require("mongoose");

const feesSchema = new mongoose.Schema({
  school: {
    type: mongoose.Schema.ObjectId,
    ref: "School",
  },
  student_id: {
    type: mongoose.Schema.ObjectId,
    ref: "Student",
  },
  amount: {
    type: String,
    required: true,
  },
  createAt: {
    type: Date,
    default: new Date(),
  },
});

module.exports = mongoose.model("Fees", feesSchema);
