const Standard = require("../models/standard.model.js");

module.exports = {
  getAllStandard: async (req, res) => {
    try {
      const schoolId = req.user.schoolId;
      const allStandard = await Standard.find({ school: schoolId }).sort({
        standard: 1,
      });
      res.status(200).json({
        success: true,
        message: "Success in fetching all classes",
        data: allStandard,
      });
    } catch (error) {
      console.log("Error fetching classes", error);
      res.status(500).json({
        success: false,
        message: "Internal Server Error [All fetched Classes Data]",
      });
    }
  },

  getSingleStandard: async (req, res) => {
    try {
      const schoolId = req.user.schoolId;
      const standardId = req.params.id;
      const allStandard = await Standard.findOne({
        school: schoolId,
        _id: standardId,
      }).populate("attendee");
      res.status(200).json({
        success: true,
        message: "Success in fetching single class",
        data: allStandard,
      });
    } catch (error) {
      console.log("Error fetching classes", error);
      res.status(500).json({
        success: false,
        message: "Internal Server Error [Single fetched Classes Data]",
      });
    }
  },

  createStandard: async (req, res) => {
    try {
      const standard = await Standard.findOne({
        school: req.user.schoolId,
        standard: req.body.standard,
      });

      const newStandard = new Standard({
        school: req.user.schoolId,
        standard: req.body.standard,
        total_fees: req.body.total_fees,
      });

      if (standard) {
        return res.status(400).json({
          success: false,
          message: "Standard already exists",
        });
      }

      await newStandard.save();
      res.status(200).json({
        success: true,
        message: "Standard created successfully",
        newStandard,
      });
    } catch (err) {
      console.log(err);
      res.status(500).json({
        success: false,
        message: "Failed to create class",
      });
    }
  },

  updateStandardWithId: async (req, res) => {
    try {
      let id = req.params.id;
      await Standard.findByIdAndUpdate({ _id: id }, { $set: { ...req.body } });
      const standardAfterUpdate = await Standard.findById({ _id: id });
      res.status(200).json({
        success: true,
        message: "Standard updated successfully",
        standardAfterUpdate,
      });
    } catch (err) {
      console.log("Error updating standard", err);
      res.status(500).json({
        success: false,
        message: "Failed to update class",
      });
    }
  },

  deleteStandardWithId: async (req, res) => {
    try {
      let id = req.params.id;
      let schoolId = req.user.schoolId;
      await Standard.findByIdAndDelete({ _id: id, school: schoolId });
      return res.status(200).json({
        success: true,
        message: "Standard deleted successfully",
      });
    } catch (error) {
      console.log("Error deleting standard", error);
      res.status(500).json({
        success: false,
        message: "Failed to delete standard",
      });
    }
  },
};
