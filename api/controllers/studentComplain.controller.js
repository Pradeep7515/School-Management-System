const StudentComplain = require("../models/studentComplain.model");
const formidable = require("formidable");
const fs = require("fs");
const path = require("path");
require("dotenv").config();

exports.createComplaint = async (req, res) => {
  try {
    const form = new formidable.IncomingForm({ multiples: true });

    form.parse(req, async (err, fields, files) => {
      if (err) {
        return res
          .status(400)
          .json({ success: false, message: "Error parsing form data" });
      }

      let uploadedFiles = [];

      // Support field name 'file' (current frontend) and legacy 'files'
      const incoming = files.file || files.files;
      if (incoming) {
        const fileArray = Array.isArray(incoming) ? incoming : [incoming];
        const uploadDir = path.join(
          __dirname,
          "../../frontend/public/images/uploaded/studentcomplain"
        );
        if (!fs.existsSync(uploadDir))
          fs.mkdirSync(uploadDir, { recursive: true });

        fileArray.forEach((file) => {
          const originalFilename = (file.originalFilename || "upload")
            .toString()
            .replace(/\s+/g, "_");
          const newPath = path.join(uploadDir, originalFilename);
          fs.writeFileSync(newPath, fs.readFileSync(file.filepath));
          uploadedFiles.push(originalFilename);
        });
      }

      const newComplain = new StudentComplain({
        student: fields.student ? fields.student[0] : req.body.studentId,
        school: req.user?.schoolId || fields.school?.[0],
        title: fields.title ? fields.title[0] : "",
        message: fields.message ? fields.message[0] : "",
        complain_images: uploadedFiles, // save multiple files
      });

      const savedComplain = await newComplain.save();

      res.status(201).json({
        success: true,
        message: "Complaint submitted successfully",
        data: savedComplain,
      });
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

// ✅ Fetch all student complaints (for teachers/admin)
exports.getStudentComplaints = async (req, res) => {
  try {
    const complaints = await StudentComplain.find({
      school: req.user.schoolId,
    });
    res.status(200).json({ success: true, data: complaints });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Failed to fetch complaints" });
  }
};

// ✅ Fetch logged-in student's complaints
exports.getMyComplaints = async (req, res) => {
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

// ✅ Serve file download (optional API endpoint)
exports.downloadComplaintFile = async (req, res) => {
  try {
    const { filename } = req.params;
    const filePath = path.join(
      __dirname,
      "../../frontend/public/images/uploaded/studentcomplain",
      filename
    );

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        message: "File not found",
      });
    }

    // Let Express set content headers based on file extension and prompt download
    res.download(filePath);
  } catch (error) {
    console.error("❌ File download error:", error);
    res
      .status(500)
      .json({ success: false, message: "Error downloading the file" });
  }
};

exports.deleteComplaint = async (req, res) => {
  try {
    const id = req.params.id;
    const schoolId = req.user.schoolId;
    const deletedComplaint = await StudentComplain.findByIdAndDelete(id, {
      school: schoolId,
    });
    if (!deletedComplaint) {
      return res
        .status(404)
        .json({ success: false, message: "Complaint not found" });
    }
    res
      .status(200)
      .json({ success: true, message: "Complaint deleted successfully" });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Failed to delete complaint" });
  }
};
