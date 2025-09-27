// backend/utils/generateStudentId.js
const Counter = require("../models/counter.model");

async function generateStudentId() {
  const year = new Date().getFullYear().toString();

  let counter = await Counter.findOne({ year });

  if (!counter) {
    counter = new Counter({ year, seq: 0 });
  }

  counter.seq += 1;
  await counter.save();

  return `${year}-${counter.seq.toString().padStart(4, "0")}`;
}

module.exports = generateStudentId;
