const express = require("express");
const authMiddleware = require("../auth/auth");

const {
  createStandard,
  updateStandardWithId,
  deleteStandardWithId,
  getAllStandard,
  getSingleStandard,
} = require("../controllers/standard.controller");

const router = express.Router();
router.post(
  "/create",
  authMiddleware(["SCHOOL", "clerk", "principal"]),
  createStandard
);
router.get(
  "/all",
  authMiddleware(["SCHOOL", "TEACHER", "clerk", "principal"]),
  getAllStandard
);
router.get(
  "/single/:id",
  authMiddleware(["SCHOOL", "clerk"]),
  getSingleStandard
);
router.patch(
  "/update/:id",
  authMiddleware(["SCHOOL", "clerk", "principal"]),
  updateStandardWithId
);
router.delete(
  "/delete/:id",
  authMiddleware(["SCHOOL", "clerk", "principal"]),
  deleteStandardWithId
);

module.exports = router;
