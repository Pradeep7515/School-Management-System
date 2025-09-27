const mongoose = require("mongoose");

const standardSchema = new mongoose.Schema({
  school: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "School",
  },
  standard: {
    type: String,
    required: true,
  },
  total_fees: {
    type: String,
    required: true,
  },

  createAt: {
    type: Date,
    default: new Date(),
  },
});

module.exports = mongoose.model("Standard", standardSchema);
