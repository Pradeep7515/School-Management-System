const StudentComplain = require("../models/studentComplain.model");
const formidable = require("formidable");
const fs = require("fs");
const path = require("path");
require("dotenv").config();

exports.createComplaint = async (req, res) => {
  try {
    const form = new formidable.IncomingForm({ multiples: false });

    form.parse(req, async (err, fields, files) => {
      if (err) {
        return res.status(400).json({
          success: false,
          message: "Error parsing form data",
        });
      }

      let photoFilename = null;

      // ✅ Handle image upload
      if (files.file) {
        const photo = Array.isArray(files.file) ? files.file[0] : files.file;
        const filepath = photo.filepath;
        const originalFilename = photo.originalFilename.replace(/ /g, "_");

        const uploadDir = path.join(
          __dirname,
          "../../frontend/public/images/uploaded/studentcomplain"
        );
        if (!fs.existsSync(uploadDir))
          fs.mkdirSync(uploadDir, { recursive: true });

        const newPath = path.join(uploadDir, originalFilename);

        fs.writeFileSync(newPath, fs.readFileSync(filepath));
        photoFilename = originalFilename;
      }

      // ✅ Fields are arrays in formidable
      const newComplain = new StudentComplain({
        student: fields.student ? fields.student[0] : req.body.studentId,
        school: req.user?.schoolId || fields.school?.[0],
        title: fields.title ? fields.title[0] : "",
        message: fields.message ? fields.message[0] : "",
        complain_image: photoFilename,
      });

      const savedComplain = await newComplain.save();

      res.status(201).json({
        success: true,
        message: "Complaint submitted successfully",
        data: savedComplain,
      });
    });
  } catch (error) {
    console.error("❌ Error registering complaint:", error);
    res.status(500).json({
      success: false,
      message: "Internal Server Error [Register Student Complaint]",
    });
  }
};

exports.getStudentComplaints = async (req, res) => {
  try {
    const complaints = await StudentComplain.find({
      student: req.user.studentId,
    });
    res.status(200).json({ success: true, data: complaints });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Failed to fetch complaints" });
  }
};

exports.getMyComplaints = async (req, res) => {
  try {
    const complaints = await StudentComplain.find({ student: req.user.id });
    res.status(200).json({ success: true, data: complaints });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Failed to fetch complaints" });
  }
};
