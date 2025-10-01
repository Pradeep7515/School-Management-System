const mongoose = require("mongoose");

const meetingSchema = new mongoose.Schema({
  school: { type: mongoose.Schema.Types.ObjectId, ref: "School" },
  title: { type: String, required: true },
  meeting_type: {
    type: String,
    enum: ["Parent-Teacher", "Parent", "Teacher"],
    required: true,
  },
  date: { type: Date, required: true },
  start_time: { type: Date, required: true },
  end_time: { type: Date, required: true },
  meeting_mode: {
    type: String,
    enum: ["Offline", "Online"],
    required: true,
  },
  location: { type: String, required: true },
  agenda: { type: String, required: true },
  notes: { type: String },
  status: {
    type: String,
    enum: ["Scheduled", "Completed", "Cancelled"],
    default: "Scheduled",
  },
  created_at: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Meeting", meetingSchema);
