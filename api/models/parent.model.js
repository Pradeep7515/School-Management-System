const mongoose = require("mongoose");

const guardianSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
  },
  relation: {
    type: String,
    required: true,
  },
});

const parentSchema = new mongoose.Schema({
  guardians: {
    type: [guardianSchema],
    required: true,
    validate: [arrayLimit, "{PATH} must have at least one guardian"],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

function arrayLimit(val) {
  return val.length > 0;
}

module.exports = mongoose.model("Parent", parentSchema);
