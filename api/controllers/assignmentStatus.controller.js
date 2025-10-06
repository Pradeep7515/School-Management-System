const AssignmentStatus = require("../models/studentAssignmentStatus.model");
const moment = require("moment");

// Create statuses for all students of a class when assignment is created
const createStatusesForAssignment = async (req, res) => {
  try {
    const { statuses } = req.body;
    const schoolId = req.user.schoolId;
    const classId = req.params.classId;
    const assignmentId = req.params.assignmentId;
    const teacherId = req.user.id;

    if (!statuses || !Array.isArray(statuses)) {
      return res.status(400).json({ message: "Invalid statuses array" });
    }

    // bulkWrite to update existing or insert if not exists
    const operations = statuses.map(({ studentId, status }) => ({
      updateOne: {
        filter: {
          class: classId,
          assignment: assignmentId,
          student: studentId,
        },
        update: {
          $set: {
            school: schoolId,
            class: classId,
            assignment: assignmentId,
            student: studentId,
            status,
            updatedByTeacher: teacherId,
          },
        },
        upsert: true, // create if does not exist
      },
    }));

    await AssignmentStatus.bulkWrite(operations);

    res.status(200).json({
      success: true,
      message: "Assignment statuses submitted/updated successfully",
    });
  } catch (error) {
    console.error("Error submitting/updating assignment statuses", error);
    res
      .status(500)
      .json({ success: false, message: "Internal server error", error });
  }
};

// Check if assignment is already taken (return array)

const checkAssignment = async (req, res) => {
  try {
    const { classId, assignmentId } = req.params;

    // Find all statuses for this assignment and class today
    const assignmentStatuses = await AssignmentStatus.find({
      class: classId,
      assignment: assignmentId,
    });

    res.status(200).json({
      success: true,
      message: "Fetched assignment statuses for today",
      assignmentStatuses, // ✅ array of all students' statuses
    });
  } catch (err) {
    console.error("Error checking assignment", err);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

const getSingleStudentAssignment = async (req, res) => {
  const { schoolId } = req.user;
  let studentId;
  if (req.user.role === "PARENT") {
    studentId = req.user.studentId;
  } else {
    studentId = req.user.id;
  }
  const { classId } = req.query;

  const statuses = await AssignmentStatus.find({
    school: schoolId,
    student: studentId,
    ...(classId ? { class: classId } : {}),
  })
    .populate({
      path: "assignment",
      select: "title description dueDate subject class",
      populate: { path: "subject", select: "subject_name subject_codename" },
    })
    .sort({ "assignment.dueDate": 1 })
    .lean();

  const data = statuses.map((s) => ({
    id: s._id,
    title: s.assignment?.title,
    description: s.assignment?.description,
    dueDate: s.assignment?.dueDate,
    subjectName: s.assignment?.subject?.subject_name,
    subjectCode: s.assignment?.subject?.subject_codename,
    status: s.status,
  }));

  res.json({ success: true, assignments: data });
};

module.exports = {
  checkAssignment,
  createStatusesForAssignment,
  getSingleStudentAssignment,
};
