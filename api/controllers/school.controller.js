const formidable = require("formidable");
const path = require("path");
const fs = require("fs");
const School = require("../models/school.model");
require("dotenv").config();
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

module.exports = {
  registerSchool: async (req, res) => {
    try {
      const form = new formidable.IncomingForm();
      form.parse(req, async (err, fields, files) => {
        const school = await School.findOne({ email: fields.email[0] });
        if (school) {
          return res
            .status(409)
            .json({ success: false, message: "Email s already registered" });
        } else {
          const photo = files.image[0];
          let filepath = photo.filepath;
          let originalFilename = photo.originalFilename.replace(" ", "_");
          let newPath = path.join(
            __dirname,
            process.env.SCHOOL_IMAGE_PATH,
            originalFilename
          );
          let photoData = fs.readFileSync(filepath);
          fs.writeFileSync(newPath, photoData);

          const salt = bcrypt.genSaltSync(10);
          const hashpassowrd = bcrypt.hashSync(fields.password[0], salt);
          const newSchool = new School({
            school_name: fields.school_name[0],
            email: fields.email[0],
            owner_name: fields.owner_name[0],
            school_image: originalFilename,
            password: hashpassowrd,
          });

          const savedSchool = await newSchool.save();
          res.status(200).json({
            success: true,
            data: savedSchool,
            message: "School registered successfully",
          });
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Failed to register school",
      });
    }
  },

  loginSchool: async (req, res) => {
    try {
      const school = await School.findOne({ email: req.body.email });
      if (school) {
        const isAuth = bcrypt.compareSync(req.body.password, school.password);
        if (isAuth) {
          const jwtSecret = process.env.JWT_SECRET;
          const token = jwt.sign(
            {
              id: school._id,
              schoolId: school._id,
              owner_name: school.owner_name,
              school_name: school.school_name,
              image_url: school.school_image,
              role: "SCHOOL",
            },
            jwtSecret
          );
          res.header("Authorization", token);
          res.status(200).json({
            success: true,
            message: "Success Login",
            user: {
              id: school._id,
              owner_name: school.owner_name,
              school_name: school.school_name,
              image_url: school.school_image,
              role: "SCHOOL",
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
        message: "Internal Server Error [School Login]",
      });
    }
  },

  getAllSchools: async (req, res) => {
    try {
      const schools = await School.find().select([
        "-password", // hide password
        "-email", // hide email
        "-owner_name", // hide owner name
        "-__v", // hide Mongoose version key
      ]);

      res.status(200).json({
        success: true,
        message: "Success in fetching all schools",
        data: schools,
      });
    } catch (error) {
      console.error("Error fetching schools:", error);
      res.status(500).json({
        success: false,
        message: "Internal Server Error [All School Data]",
      });
    }
  },

  getSchoolOwnData: async (req, res) => {
    try {
      let id;
      if (req.user.role === "SCHOOL") {
        id = req.user.id;
      } else {
        id = req.user.schoolId;
      }

      const school = await School.findOne({ _id: id }).select([
        "-password", // hide password
      ]);
      if (school) {
        res.status(200).json({ success: true, school });
      } else {
        res.status(404).json({
          success: false,
          message: "School not found",
        });
      }
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Internal Server Error [own School Data]",
      });
    }
  },

  updateSchool: async (req, res) => {
    try {
      const id = req.user.id;
      const form = new formidable.IncomingForm();
      form.parse(req, async (err, fields, files) => {
        const school = await School.findOne({ _id: id });
        if (files.image) {
          const photo = files.image[0];
          let filepath = photo.filepath;
          let originalFilename = photo.originalFilename.replace(" ", "_");

          if (school.school_image) {
            let oldImagePath = path.join(
              __dirname,
              process.env.SCHOOL_IMAGE_PATH,
              school.school_image
            );
            if (fs.existsSync(oldImagePath)) {
              fs.unlink(oldImagePath, (err) => {
                if (err) console.log("Error deleting old image.", err);
              });
            }
          }

          let newPath = path.join(
            __dirname,
            process.env.SCHOOL_IMAGE_PATH,
            originalFilename
          );
          let photoData = fs.readFileSync(filepath);
          fs.writeFileSync(newPath, photoData);

          Object.keys(fields).forEach((field) => {
            school[field] = fields[field][0];
          });
          school["school_image"] = originalFilename;
        } else {
          school["school_name"] = fields.school_name[0];
        }
        await school.save();
        res.status(200).json({
          success: true,
          message: "School updated Successfully.",
          school,
        });
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Failed to register school",
      });
    }
  },

  deleteSchool: async (req, res) => {
    try {
      const id = req.user.id; // ✅ Extracted from JWT by authMiddleware

      const school = await School.findById(id);
      if (!school) {
        return res.status(404).json({
          success: false,
          message: "School not found",
        });
      }

      // ✅ Optional: remove school image file if it exists
      if (school.school_image) {
        const imagePath = path.join(
          __dirname,
          process.env.SCHOOL_IMAGE_PATH,
          school.school_image
        );
        if (fs.existsSync(imagePath)) {
          fs.unlinkSync(imagePath);
        }
      }

      // ✅ Delete school
      await School.deleteOne({ _id: id });

      res.status(200).json({
        success: true,
        message: "School deleted successfully.",
      });
    } catch (error) {
      console.error("Error deleting school:", error);
      res.status(500).json({
        success: false,
        message: "Failed to delete school",
      });
    }
  },
};
