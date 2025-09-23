const formidable = require("formidable");
const path = require("path");
const fs = require("fs");
require("dotenv").config();
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const Student = require("../models/student.model.js");
// const Student = require("../models/Student.model");

module.exports = {
  registerStudent: async (req, res) => {
    try {
      const form = new formidable.IncomingForm();
      form.parse(req, async (err, fields, files) => {
        const student = await Student.findOne({ email: fields.email[0] });
        if (student) {
          return res
            .status(409)
            .json({ success: false, message: "Email already registered" });
        }

        // Generate Student ID
        const year = new Date().getFullYear(); // e.g., 2025
        const prefix = `ADM${year}`;

        // Find last student with this prefix
        const lastStudent = await Student.findOne({
          student_id: { $regex: `^${prefix}` },
        }).sort({ createdAt: -1 });

        let lastNumber = 0;
        if (lastStudent && lastStudent.student_id) {
          lastNumber = parseInt(lastStudent.student_id.split("-")[1]);
        }

        const newNumber = String(lastNumber + 1).padStart(3, "0"); // e.g., 001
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
          student_id: studentId, // <-- set generated student ID
          email: fields.email[0],
          name: fields.name[0],
          student_class: fields.student_class[0],
          age: fields.age[0],
          gender: fields.gender[0],
          guardian: fields.guardian[0],
          guardian_phone: fields.guardian_phone[0],
          student_image: originalFilename,
          password: hashPassword,
        });

        const savedStudent = await newStudent.save();
        res.status(200).json({
          success: true,
          data: savedStudent,
          message: "Student registered successfully",
        });
      });
    } catch (error) {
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
              name: student.student_name,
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
              student_name: student.student_name,
              image_url: student.student_image,
              role: "STUDENT",
            },
          });
        } else {
          res
            .status(401)
            .json({ success: false, message: "password is incorrect" });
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
  getStudentsWithQuery: async (req, res) => {
    try {
      // Ensure query is always a plain object
      const query = Object.fromEntries(Object.entries(req.query || {}));

      // Start building the filter
      const filterQuery = {};
      const schoolId = req.user.schoolId;
      filterQuery["school"] = schoolId;

      // Debugging logs (helps you track what’s being passed from frontend)
      // console.log("Incoming query:", query);

      // Search by student name
      if (query.search) {
        filterQuery["name"] = { $regex: query.search, $options: "i" }; // case-insensitive
      }

      // Filter by class
      if (query.student_class) {
        console.log("student class", query.student_class);
        filterQuery["student_class"] = query.student_class;
      }

      // Fetch students while excluding sensitive fields
      const students = await Student.find(filterQuery).populate(
        "student_class"
      );

      res.status(200).json({
        success: true,
        message: "Success in fetching all Students",
        data: students,
      });
    } catch (error) {
      console.error("❌ Error fetching Students:", error.message, error.stack);
      res.status(500).json({
        success: false,
        message: "Internal Server Error [All Student Data]",
      });
    }
  },

  // getStudentsWithQuery: async (req, res) => {
  //   try {
  //     const filterQuery = {};
  //     const schoolId = req.user.schoolId;
  //     filterQuery["school"] = schoolId;
  //     if (req.query.hasOwnProperty("search")) {
  //       filterQuery["name"] = { $regex: req.query.search, $options: "i" }; // case-insensitive search
  //     }
  //     if (req.query.hasOwnProperty("student_class")) {
  //       filterQuery["student_class"] = req.query.student_class;
  //     }
  //     const students = await Student.find(filterQuery).select([
  //       "-password", // hide password
  //     ]);
  //     res
  //       .status(200)
  //       .json({
  //         success: true,
  //         message: "Success in fetching all Students",
  //         data: students,
  //       });
  //   } catch (error) {
  //     console.error("Error fetching Students:", error);
  //     res
  //       .status(500)
  //       .json({
  //         success: false,
  //         message: "Internal Server Error [All Student Data]",
  //       });
  //   }
  // },

  getStudentOwnData: async (req, res) => {
    try {
      const id = req.user.id;
      const schoolId = req.user.schoolId;
      const student = await Student.findOne({
        _id: id,
        school: schoolId,
      })
        .select([
          "-password", // hide password
        ])
        .populate("student_class");
      if (student) {
        res.status(200).json({ success: true, student });
      } else {
        res.status(404).json({
          success: false,
          message: "Student not found",
        });
      }
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Internal Server Error [own Student Data]",
      });
    }
  },

  getStudentWithId: async (req, res) => {
    try {
      const id = req.params.id;
      const schoolId = req.user.schoolId;
      const student = await Student.findOne({
        _id: id,
        school: schoolId,
      }).select([
        "-password", // hide password
      ]);
      if (student) {
        res.status(200).json({ success: true, student });
      } else {
        res.status(404).json({
          success: false,
          message: "Student not found",
        });
      }
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Internal Server Error [own Student Data]",
      });
    }
  },

  updateStudent: async (req, res) => {
    try {
      const id = req.params.id;
      const schoolId = req.user.schoolId;
      const form = new formidable.IncomingForm();
      form.parse(req, async (err, fields, files) => {
        const student = await Student.findOne({ _id: id, school: schoolId });
        if (files.image) {
          const photo = files.image[0];
          let filepath = photo.filepath;
          let originalFilename = photo.originalFilename.replace(" ", "_");

          if (student.student_image) {
            let oldImagePath = path.join(
              __dirname,
              process.env.STUDENT_IMAGE_PATH,
              student.student_image
            );
            if (fs.existsSync(oldImagePath)) {
              fs.unlink(oldImagePath, (err) => {
                if (err) console.log("Error deleting old image.", err);
              });
            }
          }

          let newPath = path.join(
            __dirname,
            process.env.STUDENT_IMAGE_PATH,
            originalFilename
          );
          let photoData = fs.readFileSync(filepath);
          fs.writeFileSync(newPath, photoData);

          Object.keys(fields).forEach((field) => {
            student[field] = fields[field][0];
          });
          student["student_image"] = originalFilename;
          if (fields.password) {
            const salt = bcrypt.genSaltSync(10);
            const hashpassowrd = bcrypt.hashSync(fields.password[0], salt);
            student["password"] = hashpassowrd;
          }
        } else {
          Object.keys(fields).forEach((field) => {
            student[field] = fields[field][0];
          });
        }
        await student.save();
        res.status(200).json({
          success: true,
          message: "Student updated Successfully.",
          student,
        });
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Failed to register Student",
      });
    }
  },

  deleteStudentWithId: async (req, res) => {
    try {
      const id = req.params.id;
      const schoolId = req.user.schoolId;

      await Student.findOneAndDelete({ _id: id, school: schoolId });
      const students = await Student.find({ _id: id, school: schoolId });

      if (students.length === 0) {
        res.status(200).json({
          success: true,
          message: "Student deleted successfully",
          students,
        });
      } else {
        res.status(404).json({
          success: false,
          message: "Student not found",
        });
      }
    } catch (error) {
      console.log("Error deleting Student", error);
      res.status(500).json({
        success: false,
        message: "Failed to delete Student",
      });
    }
  },
};
