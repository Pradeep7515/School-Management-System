const Attendance = require("../models/attendance.model.js");
const moment = require("moment");
module.exports = {
  markAttendance: async (req, res) => {
    try {
      const { studentId, classId, date, status } = req.body;
      const schoolId = req.user.schoolId;
      const newAttendance = new Attendance({
        school: schoolId,
        student: studentId,
        class: classId,
        date,
        status,
      });
      await newAttendance.save();
      res
        .status(201)
        .json({ message: "Attendance marked successfully", newAttendance });
    } catch (error) {
      console.log("error -> marking attendance", error);
      res.status(500).json({ message: "Error marking attendance", error });
    }
  },
  getAttendance: async (req, res) => {
    try {
      const { studentId } = req.params;
      const attendance = await Attendance.find({
        student: studentId,
      }).populate("student");
      res
        .status(200)
        .json({ message: "Attendance fetched successfully", attendance });
    } catch (error) {
      res.status(500).json({ message: "Error fetching attendance", error });
    }
  },

  checkAttendance: async (req, res) => {
    // console.log("req.params", req.params);
    try {
      //   const { studentId, classId, date } = req.params;
      const today = moment().startOf("day");
      const attendanceForToday = await Attendance.findOne({
        class: req.params.classId,
        date: {
          //00:00 hrs to 23:59
          $gte: today.toDate(),
          $lt: moment(today).endOf("day").toDate(),
        },
      });
      if (attendanceForToday) {
        return res.status(200).json({
          message: "Attendance already marked",
          attendanceTaken: true,
          attendanceForToday,
        });
      } else {
        return res.status(200).json({
          message: "Attendance not marked",
          attendanceTaken: false,
          attendanceForToday,
        });
      }
    } catch (error) {
      res.status(500).json({ message: "Error fetching attendance", error });
    }
  },
};
