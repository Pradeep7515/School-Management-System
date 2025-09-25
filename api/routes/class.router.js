const express = require("express");
const authMiddleware = require("../auth/auth");

const {
  createClass,
  updateCalssWithId,
  deleteClassWithId,
  getAllClasses,
  getSingleClass,
  getAttendeeClass,
} = require("../controllers/class.controller");

const router = express.Router();
router.post(
  "/create",
  authMiddleware(["SCHOOL", "clerk", "principal"]),
  createClass
);
router.get(
  "/all",
  authMiddleware(["SCHOOL", "TEACHER", "clerk", "principal"]),
  getAllClasses
);
router.get("/single/:id", authMiddleware(["SCHOOL", "clerk"]), getSingleClass);
router.get("/attendee", authMiddleware(["TEACHER"]), getAttendeeClass);
router.patch(
  "/update/:id",
  authMiddleware(["SCHOOL", "clerk", "principal"]),
  updateCalssWithId
);
router.delete(
  "/delete/:id",
  authMiddleware(["SCHOOL", "clerk", "principal"]),
  deleteClassWithId
);

module.exports = router;
