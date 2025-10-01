const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema({
  school: { type: mongoose.Schema.Types.ObjectId, ref: "School" },
  title: { type: String, required: true },
  type: {
    type: String,
    enum: ["Sports", "Cultural", "Meeting", "Other"],
    required: true,
  },
  date: { type: Date, required: true },
  time: { type: String, required: true }, // store as HH:MM
  location: { type: String, required: true },
  description: { type: String, required: true },
  status: {
    type: String,
    enum: ["Scheduled", "Completed", "Cancelled"],
    default: "Scheduled",
  },
  created_at: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Event", eventSchema);
