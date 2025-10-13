const mongoose = require("mongoose");

const standardSchema = new mongoose.Schema({
  school: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "School",
  },
  standard: {
    type: Number,
    required: true,
  },
  total_fees: {
    type: Number,
    required: true,
  },

  createAt: {
    type: Date,
    default: new Date(),
  },
});

module.exports = mongoose.model("Standard", standardSchema);
