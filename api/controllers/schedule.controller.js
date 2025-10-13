const Schedule = require("../models/schedule.model.js");
const Teacher = require("../models/teacher.model.js");

module.exports = {
  // Fetch schedules by class
  getScheduleWithClass: async (req, res) => {
    try {
      const classId = req.params.id;
      const schoolId = req.user.schoolId;

      const schedules = await Schedule.find({
        school: schoolId,
        class: classId,
      })
        .populate({ path: "teacher", populate: { path: "proxy_teacher" } })
        .populate("subject");

      // Build reverse proxy map: key = proxy_teacher._id, value = ACTIVE teacher who proxies for them
      const reverseProxyTeachers = await Teacher.find({
        school: schoolId,
        status: "active",
        proxy_teacher: { $ne: null },
      })
        .select("name email status proxy_teacher")
        .populate("proxy_teacher", "_id");

      const reverseMap = new Map();
      for (const t of reverseProxyTeachers) {
        const proxiedId = t.proxy_teacher?._id?.toString();

        if (proxiedId) reverseMap.set(proxiedId, t);
      }

      // Compute effectiveTeacher: prefer forward proxy; else use reverse proxy if available
      const data = schedules.map((s) => {
        const obj = s.toObject();
        const t = obj.teacher;
        const status = (t?.status || "").toString().toLowerCase();
        const forwardProxy = t?.proxy_teacher;
        let effective = t;

        if (status === "inactive") {
          if (forwardProxy) {
            effective = forwardProxy;
          } else {
            const reverse = reverseMap.get(t?._id?.toString());
            if (reverse) effective = reverse;
          }
        }

        return {
          ...obj,
          effectiveTeacher: effective,
        };
      });

      res.status(200).json({
        success: true,
        message: "Success in fetching all Schedules",
        data,
      });
    } catch (error) {
      console.error("Error fetching Schedule with class:", error);
      res.status(500).json({
        success: false,
        message:
          "Internal Server Error [All fetched Schedules with class Data]",
      });
    }
  },

  // Create new schedule
  createSchedule: async (req, res) => {
    try {
      const { teacher, subject, selectedClass, startTime, endTime } = req.body;
      const schoolId = req.user.schoolId;

      const start = new Date(startTime);
      const end = new Date(endTime);
      const now = new Date();

      // 1. Prevent past period
      if (end < now) {
        return res.status(400).json({
          success: false,
          message: "Cannot schedule a period in the past.",
        });
      }

      // 2. Prevent lunch break
      if (start.getHours() === 13 && end.getHours() === 14) {
        return res.status(400).json({
          success: false,
          message: "Cannot schedule during lunch break (1:00 PM - 2:00 PM).",
        });
      }

      // 3. Check for overlapping periods in the same class
      const conflictClass = await Schedule.findOne({
        school: schoolId,
        class: selectedClass,
        $or: [
          { startTime: { $lt: end, $gte: start } },
          { endTime: { $gt: start, $lte: end } },
          { startTime: { $lte: start }, endTime: { $gte: end } },
        ],
      });

      if (conflictClass) {
        return res.status(400).json({
          success: false,
          message:
            "This period overlaps with an existing period in this class.",
        });
      }

      // 4. Check teacher availability
      const conflictTeacher = await Schedule.findOne({
        school: schoolId,
        teacher,
        $or: [
          { startTime: { $lt: end, $gte: start } },
          { endTime: { $gt: start, $lte: end } },
          { startTime: { $lte: start }, endTime: { $gte: end } },
        ],
      });

      if (conflictTeacher) {
        return res.status(400).json({
          success: false,
          message:
            "Teacher is already assigned to another period at this time.",
        });
      }

      // Save schedule
      const newSchedule = new Schedule({
        school: schoolId,
        teacher,
        subject,
        class: selectedClass,
        startTime: start,
        endTime: end,
      });

      await newSchedule.save();
      res.status(200).json({
        success: true,
        message: "Schedule created successfully",
        data: newSchedule,
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({
        success: false,
        message: "Failed to create schedule",
      });
    }
  },

  getScheduleWithTeacher: async (req, res) => {
    try {
      const classId = req.params.id;
      const schoolId = req.user.schoolId;
      const teacherId = req.user.id;

      const schedules = await Schedule.find({
        school: schoolId,
        class: classId,
        teacher: teacherId,
      }).populate(["teacher", "subject"]);

      res.status(200).json({
        success: true,
        message: "Success in fetching all Schedules",
        data: schedules,
      });
    } catch (error) {
      console.error("Error fetching Schedule with class:", error);
      res.status(500).json({
        success: false,
        message:
          "Internal Server Error [All fetched Schedules with class Data]",
      });
    }
  },

  // Fetch schedule by ID
  getScheduleWithId: async (req, res) => {
    try {
      const { id } = req.params;
      const schoolId = req.user.schoolId;

      const schedule = await Schedule.findOne({ _id: id, school: schoolId });
      if (!schedule) {
        return res.status(404).json({
          success: false,
          message: "Schedule not found",
        });
      }

      res.status(200).json({
        success: true,
        message: "Success in fetching Schedule",
        data: schedule,
      });
    } catch (error) {
      console.error("Error fetching Schedule with id:", error);
      res.status(500).json({
        success: false,
        message: "Internal Server Error [Fetched Schedule Data]",
      });
    }
  },

  // Update schedule by ID
  updateScheduleWithId: async (req, res) => {
    try {
      const id = req.params.id;
      const { teacher, subject, selectedClass, startTime, endTime } = req.body;
      const schoolId = req.user.schoolId;

      const start = new Date(startTime);
      const end = new Date(endTime);
      const now = new Date();

      // Prevent past period
      if (end < now) {
        return res.status(400).json({
          success: false,
          message: "Cannot schedule a period in the past.",
        });
      }

      // Prevent lunch break
      if (start.getHours() === 13 && end.getHours() === 14) {
        return res.status(400).json({
          success: false,
          message: "Cannot schedule during lunch break (1:00 PM - 2:00 PM).",
        });
      }

      // Check class conflicts (exclude current period)
      const conflictClass = await Schedule.findOne({
        _id: { $ne: id },
        school: schoolId,
        class: selectedClass,
        $or: [
          { startTime: { $lt: end, $gte: start } },
          { endTime: { $gt: start, $lte: end } },
          { startTime: { $lte: start }, endTime: { $gte: end } },
        ],
      });

      if (conflictClass) {
        return res.status(400).json({
          success: false,
          message:
            "This period overlaps with an existing period in this class.",
        });
      }

      // Check teacher conflicts (exclude current period)
      const conflictTeacher = await Schedule.findOne({
        _id: { $ne: id },
        school: schoolId,
        teacher,
        $or: [
          { startTime: { $lt: end, $gte: start } },
          { endTime: { $gt: start, $lte: end } },
          { startTime: { $lte: start }, endTime: { $gte: end } },
        ],
      });

      if (conflictTeacher) {
        return res.status(400).json({
          success: false,
          message:
            "Teacher is already assigned to another period at this time.",
        });
      }

      // Update schedule
      await Schedule.findByIdAndUpdate(id, {
        $set: {
          teacher,
          subject,
          class: selectedClass,
          startTime: start,
          endTime: end,
        },
      });

      const updatedSchedule = await Schedule.findById(id);
      res.status(200).json({
        success: true,
        message: "Schedule updated successfully",
        data: updatedSchedule,
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({
        success: false,
        message: "Failed to update schedule",
      });
    }
  },

  // Delete schedule
  deleteScheduleWithId: async (req, res) => {
    try {
      const { id } = req.params;
      const schoolId = req.user.schoolId;

      await Schedule.findOneAndDelete({ _id: id, school: schoolId });
      res.status(200).json({
        success: true,
        message: "Schedule deleted successfully",
      });
    } catch (error) {
      console.error("Error deleting Schedule:", error);
      res.status(500).json({
        success: false,
        message: "Failed to delete Schedule",
      });
    }
  },
};
