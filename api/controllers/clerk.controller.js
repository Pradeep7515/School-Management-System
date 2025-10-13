const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const Clerk = require("../models/clerk.model");
const School = require("../models/school.model");

module.exports = {
  registerClerk: async (req, res) => {
    try {
      const {
        email,
        name,
        password,
        schoolId,
        role,
        age,
        gender,
        qualification,
      } = req.body;

      const existingClerk = await Clerk.findOne({ email });
      if (existingClerk) {
        return res
          .status(409)
          .json({ success: false, message: "Email already registered" });
      }

      const school = await School.findById(schoolId);
      if (!school) {
        return res
          .status(404)
          .json({ success: false, message: "School not found" });
      }

      const salt = bcrypt.genSaltSync(10);
      const hashedPassword = bcrypt.hashSync(password, salt);

      const newClerk = new Clerk({
        email,
        name,
        password: hashedPassword,
        school: schoolId,
        role: role || "clerk",
        age,
        gender,
        qualification,
      });

      const savedClerk = await newClerk.save();
      res.status(201).json({
        success: true,
        message: "Clerk registered successfully",
        data: savedClerk,
      });
    } catch (error) {
      console.error(error);
      res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  },

  loginClerk: async (req, res) => {
    try {
      const { email, password, role } = req.body;

      // Ensure role is provided (clerk or principal)
      if (!role) {
        return res.status(400).json({
          success: false,
          message: "Role is required (clerk or principal)",
        });
      }

      // Find by email AND role to ensure correct user type logs in
      const clerk = await Clerk.findOne({ email, role }).populate("school");

      if (!clerk)
        return res.status(401).json({
          success: false,
          message: "Email not registered",
        });

      const isMatch = bcrypt.compareSync(password, clerk.password);
      if (!isMatch)
        return res
          .status(401)
          .json({ success: false, message: "Incorrect password" });

      const token = jwt.sign(
        {
          id: clerk._id,
          schoolId: clerk.school._id,
          role: clerk.role,
          name: clerk.name,
        },
        process.env.JWT_SECRET,
        { expiresIn: "1d" }
      );

      res.status(200).json({
        success: true,
        message: "Login successful",
        user: {
          id: clerk._id,
          name: clerk.name,
          role: clerk.role,
          schoolId: clerk.school._id,
          school: clerk.school,
        },
        token,
      });
    } catch (error) {
      console.error(error);
      res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  },

  getAllClerks: async (req, res) => {
    try {
      const clerks = await Clerk.find().populate("school", "school_name");
      res.status(200).json({ success: true, data: clerks });
    } catch (error) {
      console.error(error);
      res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  },
};
