const formidable = require("formidable");
const path = require("path");
const fs = require("fs");
require("dotenv").config();
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const Teacher = require("../models/teacher.model.js");

module.exports = {
  registerTeacher: async (req, res) => {
    try {
      const form = new formidable.IncomingForm();
      form.parse(req, async (err, fields, files) => {
        const teacher = await Teacher.findOne({ email: fields.email[0] });
        if (teacher) {
          return res
            .status(409)
            .json({ success: false, message: "Email s already registered" });
        } else {
          const photo = files.image[0];
          let filepath = photo.filepath;
          let originalFilename = photo.originalFilename.replace(" ", "_");
          let newPath = path.join(
            __dirname,
            process.env.TEACHER_IMAGE_PATH,
            originalFilename
          );
          let photoData = fs.readFileSync(filepath);
          fs.writeFileSync(newPath, photoData);

          const salt = bcrypt.genSaltSync(10);
          const hashpassowrd = bcrypt.hashSync(fields.password[0], salt);
          const newTeacher = new Teacher({
            school: req.user.schoolId,
            email: fields.email[0],
            name: fields.name[0],
            qualification: fields.qualification[0],
            age: fields.age[0],
            gender: fields.gender[0],
            teacher_image: originalFilename,
            password: hashpassowrd,
            proxy_teacher: fields.proxy_teacher
              ? fields.proxy_teacher[0]
              : null,
            subjects: fields.subjects ? JSON.parse(fields.subjects[0]) : [],
          });

          const savedTeacher = await newTeacher.save();
          res.status(200).json({
            success: true,
            data: savedTeacher,
            message: "Teacher registered successfully",
          });
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Failed to register Teacher",
      });
    }
  },

  loginTeacher: async (req, res) => {
    try {
      const teacher = await Teacher.findOne({ email: req.body.email });
      if (teacher) {
        const isAuth = bcrypt.compareSync(req.body.password, teacher.password);
        if (isAuth) {
          const jwtSecret = process.env.JWT_SECRET;
          const token = jwt.sign(
            {
              id: teacher._id,
              schoolId: teacher.school,
              name: teacher.teacher_name,
              image_url: teacher.teacher_image,
              subjects: teacher.subjects,
              role: "TEACHER",
            },
            jwtSecret
          );
          res.header("Authorization", token);
          res.status(200).json({
            success: true,
            message: "Success Login",
            user: {
              id: teacher._id,
              schoolId: teacher.school,
              teacher_name: teacher.teacher_name,
              image_url: teacher.teacher_image,
              subjects: teacher.subjects,
              role: "TEACHER",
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
        message: "Internal Server Error [Teacher Login]",
      });
    }
  },
  getTeachersWithQuery: async (req, res) => {
    try {
      // Ensure query is always a plain object
      const query = Object.fromEntries(Object.entries(req.query || {}));

      // Start building the filter
      const filterQuery = {};
      const schoolId = req.user.schoolId;
      filterQuery["school"] = schoolId;

      // Search by Teacher name
      if (query.search) {
        filterQuery["name"] = { $regex: query.search, $options: "i" }; // case-insensitive
      }

      // Fetch teachers while excluding sensitive fields and populate proxy_teacher and subjects
      const teachers = await Teacher.find(filterQuery)
        .select("-password") // exclude password
        .populate("proxy_teacher", "name email")
        .populate("subjects", "subject_name subject_codename");

      res.status(200).json({
        success: true,
        message: "Success in fetching all teachers",
        data: teachers,
      });
    } catch (error) {
      console.error("❌ Error fetching teachers:", error.message, error.stack);
      res.status(500).json({
        success: false,
        message: "Internal Server Error [All Teacher Data]",
      });
    }
  },

  // getteachersWithQuery: async (req, res) => {
  //   try {
  //     const filterQuery = {};
  //     const schoolId = req.user.schoolId;
  //     filterQuery["school"] = schoolId;
  //     if (req.query.hasOwnProperty("search")) {
  //       filterQuery["name"] = { $regex: req.query.search, $options: "i" }; // case-insensitive search
  //     }
  //     if (req.query.hasOwnProperty("Teacher_class")) {
  //       filterQuery["Teacher_class"] = req.query.Teacher_class;
  //     }
  //     const teachers = await Teacher.find(filterQuery).select([
  //       "-password", // hide password
  //     ]);
  //     res
  //       .status(200)
  //       .json({
  //         success: true,
  //         message: "Success in fetching all teachers",
  //         data: teachers,
  //       });
  //   } catch (error) {
  //     console.error("Error fetching teachers:", error);
  //     res
  //       .status(500)
  //       .json({
  //         success: false,
  //         message: "Internal Server Error [All Teacher Data]",
  //       });
  //   }
  // },

  getTeacherOwnData: async (req, res) => {
    try {
      const id = req.user.id;
      const schoolId = req.user.schoolId;
      const teacher = await Teacher.findOne({
        _id: id,
        school: schoolId,
      }).select([
        "-password", // hide password
      ]);
      if (teacher) {
        res.status(200).json({ success: true, data: teacher });
      } else {
        res.status(404).json({
          success: false,
          message: "Teacher not found",
        });
      }
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Internal Server Error [own Teacher Data]",
      });
    }
  },

  getTeacherWithId: async (req, res) => {
    try {
      const id = req.params.id;
      const schoolId = req.user.schoolId;
      const teacher = await Teacher.findOne({ _id: id, school: schoolId })
        .select("-password")
        .populate("proxy_teacher", "name email")
        .populate("subjects", "subject_name subject_codename");

      if (teacher) {
        res.status(200).json({ success: true, data: teacher });
      } else {
        res.status(404).json({
          success: false,
          message: "Teacher not found",
        });
      }
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Internal Server Error [own Teacher Data]",
      });
    }
  },

  updateTeacher: async (req, res) => {
    try {
      const id = req.params.id;
      const schoolId = req.user.schoolId;
      const form = new formidable.IncomingForm();
      form.parse(req, async (err, fields, files) => {
        const teacher = await Teacher.findOne({ _id: id, school: schoolId });
        if (files.image) {
          const photo = files.image[0];
          let filepath = photo.filepath;
          let originalFilename = photo.originalFilename.replace(" ", "_");

          if (Teacher.teacher_image) {
            let oldImagePath = path.join(
              __dirname,
              process.env.TEACHER_IMAGE_PATH,
              Teacher.teacher_image
            );
            if (fs.existsSync(oldImagePath)) {
              fs.unlink(oldImagePath, (err) => {
                if (err) console.log("Error deleting old image.", err);
              });
            }
          }

          let newPath = path.join(
            __dirname,
            process.env.TEACHER_IMAGE_PATH,
            originalFilename
          );
          let photoData = fs.readFileSync(filepath);
          fs.writeFileSync(newPath, photoData);

          Object.keys(fields).forEach((field) => {
            teacher[field] = fields[field][0];
          });
          teacher["teacher_image"] = originalFilename;
          if (fields.password) {
            const salt = bcrypt.genSaltSync(10);
            const hashpassowrd = bcrypt.hashSync(fields.password[0], salt);
            teacher["password"] = hashpassowrd;
          }
        } else {
          Object.keys(fields).forEach((field) => {
            teacher[field] = fields[field][0];
          });
        }
        await teacher.save();
        res.status(200).json({
          success: true,
          message: "Teacher updated Successfully.",
          Teacher,
        });
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Failed to register Teacher",
      });
    }
  },

  deleteTeacherWithId: async (req, res) => {
    try {
      const id = req.params.id;
      const schoolId = req.user.schoolId;

      await Teacher.findOneAndDelete({ _id: id, school: schoolId });
      const teachers = await Teacher.find({ _id: id, school: schoolId });

      if (teachers.length === 0) {
        res.status(200).json({
          success: true,
          message: "Teacher deleted successfully",
          teachers,
        });
      } else {
        res.status(404).json({
          success: false,
          message: "Teacher not found",
        });
      }
    } catch (error) {
      console.log("Error deleting Teacher", error);
      res.status(500).json({
        success: false,
        message: "Failed to delete Teacher",
      });
    }
  },

  updateTeacherStatus: async (req, res) => {
    try {
      const id = req.params.id;
      const schoolId = req.user.schoolId;
      const { status } = req.body; // "active" or "inactive"

      if (!["active", "inactive"].includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid status value",
        });
      }

      const teacher = await Teacher.findOne({ _id: id, school: schoolId });

      if (!teacher) {
        return res.status(404).json({
          success: false,
          message: "Teacher not found",
        });
      }

      teacher.status = status;
      await teacher.save();

      res.status(200).json({
        success: true,
        message: `Teacher status updated to ${status}`,
        data: teacher,
      });
    } catch (error) {
      console.error("Error updating teacher status:", error);
      res.status(500).json({
        success: false,
        message: "Internal Server Error [Update Teacher Status]",
      });
    }
  },
};
