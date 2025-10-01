const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
dotenv.config();

// Routes
const schoolRouter = require("./routes/school.router");
const classRouter = require("./routes/class.router");
const subjectRouter = require("./routes/subject.router");
const studentRouter = require("./routes/student.router");
const teacherRouter = require("./routes/teacher.router");
const scheduleRouter = require("./routes/schedule.router");
const attendanceRouter = require("./routes/attendance.router");
const examinationRouter = require("./routes/examination.router");
const noticeRouter = require("./routes/notice.router");
const assignmentRouter = require("./routes/assignment.router");
const feesRouter = require("./routes/fees.router");
const clerkRouter = require("./routes/clerk.router");
const meetingRouter = require("./routes/meeting.router");
const standardRouter = require("./routes/standard.router");
const studentComplainRouter = require("./routes/studentComplain.routes");
const eventRouter = require("./routes/event.router");
const parentRouter = require("./routes/parent.routes");
const app = express();

// Middleware
const corsOption = { exposedHeaders: "Authorization" };
app.use(cors(corsOption));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Routes
app.use("/api/school", schoolRouter);
app.use("/api/class", classRouter);
app.use("/api/subject", subjectRouter);
app.use("/api/student", studentRouter);
app.use("/api/teacher", teacherRouter);
app.use("/api/schedule", scheduleRouter);
app.use("/api/attendance", attendanceRouter);
app.use("/api/examination", examinationRouter);
app.use("/api/notice", noticeRouter);
app.use("/api/assignment", assignmentRouter);
app.use("/api/fees", feesRouter);
app.use("/api/clerk", clerkRouter);
app.use("/api/meeting", meetingRouter);
app.use("/api/standard", standardRouter);
app.use("/api/studentcomplain", studentComplainRouter);
app.use("/api/event", eventRouter);
app.use("/api/parent", parentRouter);

// Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

// MongoDB connection
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.log(err));
