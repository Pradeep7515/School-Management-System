const formidable = require("formidable");
const path = require("path");
const fs = require("fs");
require("dotenv").config();
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const Student = require("../models/student.model.js");
const Parent = require("../models/parent.model.js");
const mongoose = require("mongoose");

function escapeRegExp(string = "") {
  return string.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

module.exports = {
  registerStudent: async (req, res) => {
    try {
      const form = new formidable.IncomingForm();
      form.parse(req, async (err, fields, files) => {
        // Check if student email exists
        const student = await Student.findOne({ email: fields.email[0] });
        if (student) {
          return res
            .status(409)
            .json({ success: false, message: "Email already registered" });
        }

        // Create Parent with multiple guardians
        let guardians = [];
        try {
          guardians = JSON.parse(fields.guardians[0]);
        } catch (e) {
          return res
            .status(400)
            .json({ success: false, message: "Invalid guardians format" });
        }

        const newParent = new Parent({ guardians, school: req.user.schoolId });
        const savedParent = await newParent.save();

        // Generate Student ID
        const year = new Date().getFullYear();
        const prefix = `ADM${year}`;
        const lastStudent = await Student.findOne({
          student_id: { $regex: `^${prefix}` },
        }).sort({ createdAt: -1 });

        let lastNumber = 0;
        if (lastStudent && lastStudent.student_id) {
          lastNumber = parseInt(lastStudent.student_id.split("-")[1]);
        }
        const newNumber = String(lastNumber + 1).padStart(3, "0");
        const studentId = `${prefix}-${newNumber}`;

        // Handle student image
        const photo = files.image[0];
        const filepath = photo.filepath;
        const originalFilename = photo.originalFilename.replace(" ", "_");
        const newPath = path.join(
          __dirname,
          process.env.STUDENT_IMAGE_PATH,
          originalFilename
        );
        fs.writeFileSync(newPath, fs.readFileSync(filepath));

        // Hash password
        const salt = bcrypt.genSaltSync(10);
        const hashPassword = bcrypt.hashSync(fields.password[0], salt);

        // Create new student
        const newStudent = new Student({
          school: req.user.schoolId,
          updated_by: req.user.id,
          student_id: studentId,
          email: fields.email[0],
          first_name: fields.first_name[0],
          last_name: fields.last_name[0],
          standard: fields.standard[0],
          dob: fields.dob[0],
          address: fields.address[0],
          phone: fields.phone[0],
          student_class: fields.student_class[0],
          age: fields.age[0],
          gender: fields.gender[0],
          parent: savedParent._id,
          student_image: originalFilename,
          password: hashPassword,
          status: "active",
        });

        const savedStudent = await newStudent.save();

        // Link student back to parent
        savedParent.students.push(savedStudent._id);
        await savedParent.save();

        res.status(200).json({
          success: true,
          data: savedStudent,
          message: "Student registered successfully",
        });
      });
    } catch (error) {
      console.error(error);
      res
        .status(500)
        .json({ success: false, message: "Failed to register Student" });
    }
  },

  loginStudent: async (req, res) => {
    try {
      const student = await Student.findOne({ email: req.body.email });
      if (student) {
        const isAuth = bcrypt.compareSync(req.body.password, student.password);
        if (isAuth) {
          const jwtSecret = process.env.JWT_SECRET;
          const token = jwt.sign(
            {
              id: student._id,
              schoolId: student.school,
              first_name: student.first_name,
              last_name: student.last_name,
              image_url: student.student_image,
              role: "STUDENT",
            },
            jwtSecret
          );
          res.header("Authorization", token);
          res.status(200).json({
            success: true,
            message: "Success Login",
            user: {
              id: student._id,
              schoolId: student.school,
              first_name: student.first_name,
              last_name: student.last_name,
              image_url: student.student_image,
              role: "STUDENT",
            },
          });
        } else {
          res
            .status(401)
            .json({ success: false, message: "Password is incorrect" });
        }
      } else {
        res
          .status(401)
          .json({ success: false, message: "Email is not registered" });
      }
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Internal Server Error [Student Login]",
      });
    }
  },

  // getStudentsWithQuery: async (req, res) => {
  //   try {
  //     const query = Object.fromEntries(Object.entries(req.query || {}));
  //     const filterQuery = { school: req.user.schoolId };

  //     if (query.search)
  //       filterQuery["$or"] = [
  //         { first_name: { $regex: query.search, $options: "i" } },
  //         { last_name: { $regex: query.search, $options: "i" } },
  //       ];
  //     if (query.student_class)
  //       filterQuery["student_class"] = query.student_class;

  //     const students = await Student.find(filterQuery)
  //       .populate("student_class")
  //       .populate("parent")
  //       .populate("standard");

  //     res
  //       .status(200)
  //       .json({ success: true, message: "Success", data: students });
  //   } catch (error) {
  //     console.error(error);
  //     res
  //       .status(500)
  //       .json({ success: false, message: "Internal Server Error" });
  //   }
  // },

  getStudentsWithQuery: async (req, res) => {
    try {
      const query = Object.fromEntries(Object.entries(req.query || {}));
      const filterQuery = { school: req.user.schoolId };

      // Pagination
      const page = Math.max(1, parseInt(query.page, 10) || 1);
      const limit = Math.min(100, Math.max(1, parseInt(query.limit, 10) || 20));
      const skip = (page - 1) * limit;

      // Search by first/last name
      if (query.search) {
        const safe = escapeRegExp(query.search);
        const regex = new RegExp(safe, "i");
        filterQuery["$or"] = [
          { first_name: { $regex: regex } },
          { last_name: { $regex: regex } },
        ];
      }

      // Filter by class
      if (
        query.student_class &&
        mongoose.Types.ObjectId.isValid(query.student_class)
      ) {
        filterQuery["student_class"] = query.student_class;
      }

      // Count for pagination
      const total = await Student.countDocuments(filterQuery);

      // Query with population
      const students = await Student.find(filterQuery)
        .select("-password -sensitiveField") // exclude sensitive fields
        .populate("student_class")
        .populate("parent", "first_name last_name phone")
        .populate("standard", "name total_fees")
        .sort({ first_name: 1 })
        .skip(skip)
        .limit(limit)
        .lean();

      res.status(200).json({
        success: true,
        message: "Success",
        meta: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
        data: students,
      });
    } catch (error) {
      console.error("getStudentsWithQuery error:", error);
      res.status(500).json({
        success: false,
        message: "Internal Server Error",
      });
    }
  },

  getStudentOwnData: async (req, res) => {
    try {
      let id = req.user.id;
      if (req.user.role === "PARENT") {
        id = req.user.studentId;
      }
      const student = await Student.findOne({
        _id: id,
        school: req.user.schoolId,
      })
        .select("-password")
        .populate("student_class")
        .populate("parent")
        .populate("standard");
      if (!student)
        return res
          .status(404)
          .json({ success: false, message: "Student not found" });
      res.status(200).json({ success: true, student });
    } catch (error) {
      console.error(error);
      res
        .status(500)
        .json({ success: false, message: "Internal Server Error" });
    }
  },

  getStudentWithId: async (req, res) => {
    try {
      const id = req.params.id;
      const schoolId = req.user.schoolId;
      const student = await Student.findOne({ _id: id, school: schoolId })
        .select("-password")
        .populate("parent")
        .populate("student_class")
        .populate("standard");
      if (student) res.status(200).json({ success: true, student });
      else
        res.status(404).json({ success: false, message: "Student not found" });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Internal Server Error [own Student Data]",
      });
    }
  },

  getStudentWithClassId: async (req, res) => {
    try {
      const schoolId = req.user.schoolId;
      const classId = req.params.id;
      const assignments = await Student.find({
        student_class: classId,
        school: schoolId,
      })
        .populate("student_class")
        .populate("parent");
      res.status(200).json({
        success: true,
        message: "Assignments fetched successfully",
        data: assignments,
      });
    } catch (error) {
      console.log(error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch assignments",
      });
    }
  },

  updateStudent: async (req, res) => {
    try {
      const id = req.params.id;
      const schoolId = req.user.schoolId;
      const form = new formidable.IncomingForm();
      form.parse(req, async (err, fields, files) => {
        const student = await Student.findOne({
          _id: id,
          school: schoolId,
        }).populate("parent");
        if (!student)
          return res
            .status(404)
            .json({ success: false, message: "Student not found" });

        // Update parent guardians
        if (fields.guardians) {
          let guardians = [];
          try {
            guardians = JSON.parse(fields.guardians[0]);
          } catch (e) {
            return res
              .status(400)
              .json({ success: false, message: "Invalid guardians format" });
          }
          student.parent.guardians = guardians;
          await student.parent.save();
        }

        // Handle student image
        if (files.image) {
          const photo = files.image[0];
          const filepath = photo.filepath;
          const originalFilename = photo.originalFilename.replace(" ", "_");

          if (student.student_image) {
            const oldImagePath = path.join(
              __dirname,
              process.env.STUDENT_IMAGE_PATH,
              student.student_image
            );
            if (fs.existsSync(oldImagePath)) fs.unlinkSync(oldImagePath);
          }

          const newPath = path.join(
            __dirname,
            process.env.STUDENT_IMAGE_PATH,
            originalFilename
          );
          fs.writeFileSync(newPath, fs.readFileSync(filepath));
          student.student_image = originalFilename;
        }

        // Update other fields
        ["name", "email", "standard", "student_class", "age", "gender"].forEach(
          (field) => {
            if (fields[field]) student[field] = fields[field][0];
          }
        );

        if (fields.password) {
          const salt = bcrypt.genSaltSync(10);
          student.password = bcrypt.hashSync(fields.password[0], salt);
        }

        await student.save();
        res.status(200).json({
          success: true,
          message: "Student updated successfully",
          student,
        });
      });
    } catch (error) {
      console.error(error);
      res
        .status(500)
        .json({ success: false, message: "Failed to update Student" });
    }
  },

  deleteStudentWithId: async (req, res) => {
    try {
      const id = req.params.id;
      const schoolId = req.user.schoolId;

      await Student.findOneAndDelete({ _id: id, school: schoolId });
      const students = await Student.find({ _id: id, school: schoolId });

      if (students.length === 0)
        res.status(200).json({
          success: true,
          message: "Student deleted successfully",
          students,
        });
      else
        res.status(404).json({ success: false, message: "Student not found" });
    } catch (error) {
      console.log("Error deleting Student", error);
      res
        .status(500)
        .json({ success: false, message: "Failed to delete Student" });
    }
  },
  updateStudentStatus: async (req, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;

      if (!["active", "inactive", "suspended"].includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid status value",
        });
      }

      const student = await Student.findByIdAndUpdate(
        id,
        { status },
        { new: true }
      );

      if (!student) {
        return res.status(404).json({
          success: false,
          message: "Student not found",
        });
      }

      res.status(200).json({
        success: true,
        message: `Student status updated to ${status}`,
        data: student,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Error updating student status",
        error: error.message,
      });
    }
  },
};
