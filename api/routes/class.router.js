const express = require("express");
const authMiddleware = require("../auth/auth");

const {
  createClass,
  updateCalssWithId,
  deleteClassWithId,
  getAllClasses,
  getSingleClass,
  getAttendeeClass,
  getClassesWithCounts,
} = require("../controllers/class.controller");

const router = express.Router();
router.post(
  "/create",
  authMiddleware(["SCHOOL", "clerk", "principal"]),
  createClass
);
router.get(
  "/all",
  authMiddleware([
    "SCHOOL",
    "TEACHER",
    "clerk",
    "principal",
    "PARENT",
    "STUDENT",
  ]),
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

router.get(
  "/classes/with-counts",
  authMiddleware(["SCHOOL", "clerk"]),
  getClassesWithCounts
);

module.exports = router;
