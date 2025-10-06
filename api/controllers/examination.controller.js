const Examination = require("../models/examination.model.js");
module.exports = {
  newExamination: async (req, res) => {
    try {
      const schoolId = req.user.schoolId;
      const { date, subjectId, examtype, classId, total_mark, pass_mark } =
        req.body;
      const newExamination = new Examination({
        school: schoolId,
        examDate: date,
        subject: subjectId,
        examtype,
        class: classId,
        total_mark,
        pass_mark,
      });
      const saveDate = await newExamination.save();
      res.status(200).json({
        success: true,
        message: "Examination created successfully",
        data: saveDate,
      });
    } catch (error) {
      console.log(error);
      res.status(500).json({
        success: false,
        message: "Failed to create examination",
      });
    }
  },

  getAllExamination: async (req, res) => {
    try {
      const schoolId = req.user.schoolId;
      const examinations = await Examination.find({ school: schoolId });
      res.status(200).json({
        success: true,
        message: "Examinations fetched successfully",
        data: examinations,
      });
    } catch (error) {
      console.log(error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch examinations",
      });
    }
  },
  getExaminationsByClass: async (req, res) => {
    try {
      const schoolId = req.user.schoolId;
      const classId = req.params.id;
      const examinations = await Examination.find({
        class: classId,
        school: schoolId,
      })
        .populate("subject")
        .populate("class");
      res.status(200).json({
        success: true,
        message: "Examinations fetched successfully",
        data: examinations,
      });
    } catch (error) {
      console.log(error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch examinations",
      });
    }
  },

  updateExaminationWithId: async (req, res) => {
    try {
      const schoolId = req.user.schoolId;
      const examinationId = req.params.id;
      const { date, subjectId, examtype, total_mark, pass_mark } = req.body;
      await Examination.findOneAndUpdate(
        { _id: examinationId, school: schoolId },
        {
          $set: {
            examDate: date,
            subject: subjectId,
            examtype,
            total_mark,
            pass_mark,
          },
        }
      );
      res.status(200).json({
        success: true,
        message: "Examination updated successfully",
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Failed to update examination",
      });
    }
  },

  deleteExaminationWithId: async (req, res) => {
    try {
      const schoolId = req.user.schoolId;
      const examinationId = req.params.id;
      await Examination.findOneAndDelete({
        _id: examinationId,
        school: schoolId,
      });
      res.status(200).json({
        success: true,
        message: "Examination deleted successfully",
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Failed to delete examination",
      });
    }
  },
};
