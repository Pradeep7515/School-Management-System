const express = require("express");
const authMiddleware = require("../auth/auth");
const {
  createEvent,
  getEvents,
  updateEvent,
  deleteEvent,
} = require("../controllers/event.controller.js");

const router = express.Router();

router.post("/", authMiddleware(["SCHOOL", "clerk", "principal"]), createEvent);
router.get(
  "/all",
  authMiddleware(["SCHOOL", "clerk", "principal", "STUDENT"]),
  getEvents
);
router.patch(
  "/:id",
  authMiddleware(["SCHOOL", "clerk", "principal"]),
  updateEvent
);
router.delete(
  "/:id",
  authMiddleware(["SCHOOL", "clerk", "principal"]),
  deleteEvent
);

module.exports = router;
