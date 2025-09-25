import mongoose from "mongoose";

const meetingSchema = new mongoose.Schema({
  title: { type: String, required: true },
  meeting_type: {
    type: String,
    enum: ["Parent-Teacher", "Staff", "Teacher-Guardian", "One-on-One"],
    required: true,
  },
  date: { type: Date, required: true },
  duration: { type: Number, required: true }, // minutes
  location: { type: String, required: true },
  agenda: { type: String, required: true },
  notes: { type: String },
  status: {
    type: String,
    enum: ["Scheduled", "Ongoing", "Completed", "Cancelled"],
    default: "Scheduled",
  },
  created_at: { type: Date, default: Date.now },
});

export default mongoose.model("Meeting", meetingSchema);
