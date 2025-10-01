const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const Parent = require("../models/parent.model.js");
const { sendEmail } = require("../utils/sendEmail.js"); // import helper

module.exports = {
  registerParent: async (req, res) => {
    try {
      const { email, phone, password, confirm_password } = req.body;

      if (!email || !phone || !password || !confirm_password) {
        return res
          .status(400)
          .json({ success: false, message: "All fields are required" });
      }

      if (password !== confirm_password) {
        return res
          .status(400)
          .json({ success: false, message: "Passwords do not match" });
      }

      // Find parent that has this guardian email
      const parent = await Parent.findOne({ "guardians.email": email });
      if (!parent) {
        return res.status(404).json({
          success: false,
          message: "Email not registered as guardian",
        });
      }

      // Update the guardian info
      const guardianIndex = parent.guardians.findIndex(
        (g) => g.email === email
      );
      if (guardianIndex === -1) {
        return res
          .status(404)
          .json({ success: false, message: "Guardian not found" });
      }

      const hashedPassword = bcrypt.hashSync(password, 10);

      parent.guardians[guardianIndex].phone = phone;
      parent.guardians[guardianIndex].password = hashedPassword;
      parent.guardians[guardianIndex].confirm_password = hashedPassword;
      parent.guardians[guardianIndex].approved = false; // Still pending approval

      await parent.save();

      // 📧 Send "pending approval" email
      await sendEmail({
        to: email,
        subject: "Parent Account Registration - Pending Approval",
        html: `
        <h2>Dear ${parent.guardians[guardianIndex].name},</h2>
        <p>Your account has been created successfully.</p>
        <p>However, it is currently <b>pending approval</b> from the school admin.</p>
        <p>Once approved, you will receive another email notification and you will be able to log in.</p>
        <br/>
        <p>Regards,<br/>School Management Team</p>
      `,
      });

      return res.status(200).json({
        success: true,
        message: "Parent registered successfully. Awaiting approval.",
        guardian: parent.guardians[guardianIndex],
      });
    } catch (error) {
      console.error(error);
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  },

  loginParent: async (req, res) => {
    try {
      const { email, password } = req.body;

      // Find parent document where guardians array contains the email
      const parent = await Parent.findOne({
        "guardians.email": email,
      })
        .populate("school")
        .populate("students");

      if (!parent) {
        return res
          .status(401)
          .json({ success: false, message: "Email is not registered" });
      }

      // Verify parent belongs to the school (optional, if req.user.schoolId available)
      if (req.user && parent.school.toString() !== req.user.schoolId) {
        return res.status(403).json({
          success: false,
          message: "You are not authorized for this school",
        });
      }

      // Find the specific guardian
      const guardian = parent.guardians.find((g) => g.email === email);
      if (!guardian) {
        return res
          .status(401)
          .json({ success: false, message: "Email is not registered" });
      }

      // Check if password matches
      const isAuth = bcrypt.compareSync(password, guardian.password);
      if (!isAuth) {
        return res
          .status(401)
          .json({ success: false, message: "Password is incorrect" });
      }

      // Check if parent is approved
      // const checkStatus = guardian.approved === false;

      // if (checkStatus) {
      //   return res
      //     .status(401)
      //     .json({ success: false, message: "Parent is not approved" });
      // }

      // Check approval
      if (!guardian.approved) {
        return res.status(403).json({
          success: false,
          message:
            "Your account is not approved yet. Please wait for admin approval.",
        });
      }

      // Generate JWT
      const token = jwt.sign(
        {
          id: guardian._id,
          parentId: parent._id,
          name: guardian.name,
          relation: guardian.relation,
          schoolId: parent.school._id, // include schoolId in token
          studentId: parent.students[0]._id,

          role: "PARENT",
        },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
      );

      res
        .header("Authorization", token)
        .status(200)
        .json({
          success: true,
          message: "Parent login successful",
          token,
          user: {
            id: guardian._id,
            parentId: parent._id,
            name: guardian.name,
            relation: guardian.relation,
            schoolId: parent.school._id,
            school: parent.school,
            studentId: parent.students[0]._id,
            student: parent.students[0],

            role: "PARENT",
          },
        });
    } catch (error) {
      console.error("Parent Login Error:", error);
      res
        .status(500)
        .json({ success: false, message: "Internal Server Error" });
    }
  },

  getAllParent: async (req, res) => {
    try {
      const parents = await Parent.find();
      res.json({ success: true, data: parents });
    } catch (err) {
      console.error("Error fetching parents:", err);
      res.status(500).json({ success: false, message: "Server error" });
    }
  },

  updateParentStatus: async (req, res) => {
    try {
      const { parentId, guardianId } = req.params;
      const { approved } = req.body;

      const parent = await Parent.findById(parentId);
      if (!parent)
        return res
          .status(404)
          .json({ success: false, message: "Parent not found" });

      const guardian = parent.guardians.id(guardianId);
      if (!guardian)
        return res
          .status(404)
          .json({ success: false, message: "Guardian not found" });

      guardian.approved = approved;
      await parent.save();

      // Send email when approved
      if (approved) {
        await sendEmail({
          to: guardian.email,
          subject: "Your Parent Account is Approved ✅",
          html: `
            <h2>Dear ${guardian.name},</h2>
            <p>Your account has been approved by the school admin.</p>
            <p>You can now login and access the parent portal.</p>
            <br/>
            <p>Regards,<br/>School Management Team</p>
          `,
        });
      }

      res.json({
        success: true,
        message: `Guardian status updated to ${
          approved ? "Approved" : "Not Approved"
        }`,
        guardian,
      });
    } catch (err) {
      console.error("Error updating guardian status:", err);
      res.status(500).json({ success: false, message: "Server error" });
    }
  },
};
