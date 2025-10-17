const MultiExam = require("../models/multiExam.model");
const formidable = require("formidable");

module.exports = {
  createMultiExam: async (req, res) => {
    try {
      const form = new formidable.IncomingForm({ multiples: true });
      form.parse(req, async (err, fields) => {
        if (err)
          return res
            .status(400)
            .json({ success: false, message: "Error parsing form data" });

        const {
          class: classId,
          standard: standardId,
          examType,
          exams,
        } = fields;
        const parsedExams = JSON.parse(exams);

        const newExam = new MultiExam({
          school: req.user.schoolId,
          class: Array.isArray(classId) ? classId[0] : classId,
          standard: Array.isArray(standardId) ? standardId[0] : standardId,
          examType: Array.isArray(examType) ? examType[0] : examType,
          exams: parsedExams,
        });

        await newExam.save();

        res.status(201).json({
          success: true,
          message: "Exam timetable created successfully",
          data: newExam,
        });
      });
    } catch (error) {
      console.error(error);
      res
        .status(500)
        .json({ success: false, message: "Failed to create exam timetable" });
    }
  },

  getAllMultiExams: async (req, res) => {
    try {
      const schoolId = req.user.schoolId;
      const exams = await MultiExam.find({ school: schoolId })
        .populate("class")
        .populate("standard")
        .populate("exams.subject");
      res.status(200).json({
        success: true,
        message: "Exam timetables fetched successfully",
        data: exams,
      });
    } catch (error) {
      res
        .status(500)
        .json({ success: false, message: "Failed to fetch exam timetables" });
    }
  },

  getMultiExamsByClass: async (req, res) => {
    try {
      const schoolId = req.user.schoolId;
      const classId = req.params.classId;
      const exams = await MultiExam.find({ school: schoolId, class: classId })
        .populate("class")
        .populate("standard")
        .populate("exams.subject");
      res.status(200).json({
        success: true,
        message: "Exam timetables fetched successfully",
        data: exams,
      });
    } catch (error) {
      res
        .status(500)
        .json({ success: false, message: "Failed to fetch exam timetables" });
    }
  },

  getMultiExamsBySubject: async (req, res) => {
    try {
      const schoolId = req.user.schoolId;
      const subjectId = req.query.subjectId; // get subjectId from query params

      const exams = await MultiExam.find({
        school: schoolId,
        exams: { $elemMatch: { subject: subjectId } },
      })
        .populate("class")
        .populate("standard")
        .populate("exams.subject");

      res.status(200).json({
        success: true,
        message: "Exam timetables fetched successfully",
        data: exams,
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch exam timetables",
      });
    }
  },

  deleteMultiExamById: async (req, res) => {
    try {
      const schoolId = req.user.schoolId;
      const examId = req.params.id;
      await MultiExam.findOneAndDelete({ _id: examId, school: schoolId });
      res.status(200).json({
        success: true,
        message: "Exam timetable deleted successfully",
      });
    } catch (error) {
      res
        .status(500)
        .json({ success: false, message: "Failed to delete exam timetable" });
    }
  },
};
