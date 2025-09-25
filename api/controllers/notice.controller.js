const Notice = require("../models/notice.model.js");

module.exports = {
  getAllNotices: async (req, res) => {
    try {
      // console.log("user data", req.user);
      const schoolId = req.user.schoolId;
      const allNotices = await Notice.find({ school: schoolId });
      res.status(200).json({
        success: true,
        message: "Success in fetching all Notices",
        data: allNotices,
      });
    } catch (error) {
      console.log("Error fetching Notices", error);
      res.status(500).json({
        success: false,
        message: "Internal Server Error [All fetched Notices Data]",
      });
    }
  },

  getTeacherNotices: async (req, res) => {
    try {
      const schoolId = req.user.schoolId;
      const allNotices = await Notice.find({
        school: schoolId,
        audience: "teacher",
      });
      res.status(200).json({
        success: true,
        message: "Success in fetching all Notices",
        data: allNotices,
      });
    } catch (error) {
      console.log("Error fetching Notices", error);
      res.status(500).json({
        success: false,
        message: "Internal Server Error [All fetched Notices Data]",
      });
    }
  },

  getStudentNotices: async (req, res) => {
    try {
      // console.log("user data", req.user);
      const schoolId = req.user.schoolId;
      const allNotices = await Notice.find({
        school: schoolId,
        audience: "student",
      });
      res.status(200).json({
        success: true,
        message: "Success in fetching all Notices",
        data: allNotices,
      });
    } catch (error) {
      console.log("Error fetching Notices", error);
      res.status(500).json({
        success: false,
        message: "Internal Server Error [All fetched Notices Data]",
      });
    }
  },

  createNotice: async (req, res) => {
    try {
      const { title, message, audience } = req.body;
      const newNotice = new Notice({
        school: req.user.schoolId,
        title,
        message,
        audience,
      });

      await newNotice.save();
      res.status(200).json({
        success: true,
        message: "Notice created successfully",
        newNotice,
      });
    } catch (err) {
      console.log(err);
      res.status(500).json({
        success: false,
        message: "Failed to create Notice",
      });
    }
  },

  updateCalssWithId: async (req, res) => {
    try {
      let id = req.params.id;
      await Notice.findByIdAndUpdate({ _id: id }, { $set: { ...req.body } });
      const NoticeAfterUpdate = await Notice.findById({ _id: id });
      res.status(200).json({
        success: true,
        message: "Notice updated successfully",
        data: NoticeAfterUpdate,
      });
    } catch (err) {
      console.log("Error updating Notice", err);
      res.status(500).json({
        success: false,
        message: "Failed to update Notice",
      });
    }
  },

  deleteNoticeWithId: async (req, res) => {
    try {
      let id = req.params.id;
      let schoolId = req.user.schoolId;

      await Notice.findByIdAndDelete({ _id: id, school: schoolId });
      return res.status(200).json({
        success: true,
        message: "Notice deleted successfully",
      });
    } catch (error) {
      console.log("Error deleting Notice", error);
      res.status(500).json({
        success: false,
        message: "Failed to delete Notice",
      });
    }
  },
};
