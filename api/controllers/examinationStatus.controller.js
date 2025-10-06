const ExaminationStatus = require("../models/examinationStatus.model");

// Create mark for all students of a class when examination is created
const createStatusesForExamination = async (req, res) => {
  try {
    const { mark } = req.body;
    const schoolId = req.user.schoolId;
    const classId = req.params.classId;
    const examinationId = req.params.examinationId;
    const teacherId = req.user.id;

    if (!mark || !Array.isArray(mark)) {
      return res.status(400).json({ message: "Invalid mark array" });
    }

    // bulkWrite to update existing or insert if not exists
    const operations = mark.map(({ studentId, mark }) => ({
      updateOne: {
        filter: {
          class: classId,
          examination: examinationId,
          student: studentId,
        },
        update: {
          $set: {
            school: schoolId,
            class: classId,
            examination: examinationId,
            student: studentId,
            mark,
            updatedByTeacher: teacherId,
          },
        },
        upsert: true, // create if does not exist
      },
    }));

    await ExaminationStatus.bulkWrite(operations);

    res.status(200).json({
      success: true,
      message: "Examination mark submitted/updated successfully",
    });
  } catch (error) {
    console.error("Error submitting/updating examination mark", error);
    res
      .status(500)
      .json({ success: false, message: "Internal server error", error });
  }
};

// Check if examination mark is already taken (return array)

const checkExamination = async (req, res) => {
  try {
    const { classId, examinationId } = req.params;

    // Find all mark for this examination and class today
    const examinationStatuses = await ExaminationStatus.find({
      class: classId,
      examination: examinationId,
    });

    res.status(200).json({
      success: true,
      message: "Fetched examination mark for today",
      examinationStatuses, // ✅ array of all students' mark
    });
  } catch (err) {
    console.error("Error checking examination", err);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};

const getSingleStudentExamination = async (req, res) => {
  const { schoolId } = req.user;
  let studentId;
  if (req.user.role === "PARENT") {
    studentId = req.user.studentId;
  } else {
    studentId = req.user.id;
  }
  const { classId } = req.query;

  const mark = await ExaminationStatus.find({
    school: schoolId,
    student: studentId,
    ...(classId ? { class: classId } : {}),
  })
    .populate({
      path: "examination",
      select: "pass_mark total_mark examtype",
      populate: { path: "subject", select: "subject_name subject_codename" },
    })
    .sort({ "examination.mark": 1 })
    .lean();

  const data = mark.map((s) => ({
    id: s._id,
    subjectName: s.examination?.subject?.subject_name,
    subjectCode: s.examination?.subject?.subject_codename,
    mark: s.mark,
    passMark: s.examination?.pass_mark,
    totalMark: s.examination?.total_mark,
    examType: s.examination?.examtype,
  }));

  res.json({ success: true, examinations: data });
};

module.exports = {
  checkExamination,
  createStatusesForExamination,
  getSingleStudentExamination,
};
