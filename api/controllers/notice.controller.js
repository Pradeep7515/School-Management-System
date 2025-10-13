const Notice = require("../models/notice.model.js");

module.exports = {
  getAllNotices: async (req, res) => {
    try {
      const schoolId = req.user.schoolId;

      const raw = (req.query.audience || "").toLowerCase();

      let audiences;
      if (raw === "all") {
        audiences = ["teacher", "student", "parent"];
      } else if (raw.includes(",")) {
        audiences = raw
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
      } else if (raw) {
        audiences = [raw];
      }

      const allNotices = await Notice.find({
        school: schoolId,
        audience: { $in: audiences },
      }).populate("standard");

      res.status(200).json({
        success: true,
        message: "Success in fetching Notices",
        data: allNotices,
      });
    } catch (error) {
      console.log("Error fetching Notices", error);
      res.status(500).json({
        success: false,
        message: "Internal Server Error [Notices fetch]",
      });
    }
  },

  createNotice: async (req, res) => {
    try {
      const { title, message, audience, standard } = req.body;
      const newNotice = new Notice({
        school: req.user.schoolId,
        title,
        message,
        audience,
        standard,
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
