import * as React from "react";
import { useState, useEffect } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Box,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Button,
  TablePagination,
  Typography,
} from "@mui/material";
import { Link } from "react-router-dom";
import axios from "axios";
import { baseApi } from "../../../environment";

export default function ExaminationsTeacher() {
  const [examinations, setExaminations] = useState([]);
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);

  const user = JSON.parse(localStorage.getItem("user"));
  const subjectIds = user?.subjects || []; // array of assigned subject IDs

  // Fetch classes
  const fetchClasses = async () => {
    try {
      const response = await axios.get(`${baseApi}/class/all`);
      setClasses(response.data.data);
      if (response.data.data.length > 0)
        setSelectedClass(response.data.data[0]._id);
    } catch (error) {
      console.log("Error fetching classes:", error);
    }
  };

  // Fetch examinations for selected class
  const fetchExaminations = async () => {
    try {
      if (!selectedClass) return;
      const response = await axios.get(
        `${baseApi}/examination/class/${selectedClass}`
      );
      setExaminations(response.data.data);
    } catch (error) {
      console.log("Error fetching examinations:", error);
    }
  };

  // Fetch exams by subject (your original function)
  const [exams, setExams] = useState([]);
  const fetchExamsBySubject = async () => {
    try {
      const examRes = await axios.get(`${baseApi}/multiExam/all`);
      const multiExams = examRes.data.data;

      // Flatten exams with reference to original document
      const allExams = multiExams.flatMap((doc) =>
        doc.exams.map((exam) => ({
          ...exam,
          class: doc.class,
          standard: doc.standard,
          examType: doc.examType,
          school: doc.school,
          docId: doc._id,
        }))
      );

      // Filter by subjectIds and selectedClass
      const filteredExams = allExams.filter(
        (exam) =>
          subjectIds.includes(exam.subject?._id) &&
          (selectedClass ? exam.class?._id === selectedClass : true)
      );

      setExams(filteredExams);
      console.log("filteredExams", filteredExams);
    } catch (error) {
      console.log("Error fetching exams by subject", error);
    }
  };

  useEffect(() => {
    fetchClasses();
    fetchExamsBySubject();
  }, []);

  useEffect(() => {
    fetchExaminations();
  }, [selectedClass]);

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0); // reset page
  };

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return `${date.getDate()}-${date.getMonth() + 1}-${date.getFullYear()}`;
  };

  // Group exams by docId for data-wise table
  const examsByDoc = exams.reduce((acc, exam) => {
    if (!acc[exam.docId]) acc[exam.docId] = [];
    acc[exam.docId].push(exam);
    return acc;
  }, {});

  const docIds = Object.keys(examsByDoc);

  return (
    <>
      {/* Class Selector */}
      <Paper sx={{ mb: 2, p: 2 }}>
        <FormControl sx={{ minWidth: 210 }}>
          <InputLabel id="class-select-label">Student Class</InputLabel>
          <Select
            labelId="class-select-label"
            value={selectedClass}
            onChange={(e) => setSelectedClass(e.target.value)}
          >
            <MenuItem value="">Select class</MenuItem>
            {classes.map((cls) => (
              <MenuItem key={cls._id} value={cls._id}>
                {cls.class_standard?.standard} ({cls.class_section})
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Paper>

      {/* Examinations Table */}
      <TableContainer sx={{ mb: 4 }} component={Paper}>
        <Table sx={{ minWidth: 650 }} aria-label="examinations table">
          <TableHead>
            <TableRow>
              <TableCell>
                <b>Exam Date</b>
              </TableCell>
              <TableCell>
                <b>Subject</b>
              </TableCell>
              <TableCell>
                <b>Exam Type</b>
              </TableCell>
              <TableCell align="right">
                <b>View</b>
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {examinations.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} align="center">
                  No Examinations Found
                </TableCell>
              </TableRow>
            ) : (
              examinations
                // filter exams by subjects assigned to the teacher
                .filter((exam) => subjectIds.includes(exam.subject?._id))
                // pagination
                .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                .map((exam) => (
                  <TableRow key={exam._id}>
                    <TableCell>{formatDate(exam.examDate)}</TableCell>
                    <TableCell>
                      {exam.subject?.subject_name} (
                      {exam.subject?.subject_codename})
                    </TableCell>
                    <TableCell>{exam.examtype}</TableCell>
                    <TableCell align="right">
                      <Button
                        component={Link}
                        to={`/teacher/examinations/${exam.class?._id}/${exam._id}`}
                        variant="contained"
                        color="primary"
                        size="small"
                      >
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
            )}
          </TableBody>
        </Table>

        {/* Pagination */}
        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={
            examinations.filter((exam) =>
              subjectIds.includes(exam.subject?._id)
            ).length
          }
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </TableContainer>

      {/* MultiExam Tables */}
      {docIds.length === 0 ? (
        <Typography variant="h6" align="center">
          No Examinations Found
        </Typography>
      ) : (
        docIds
          .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
          .map((docId) => {
            const docExams = examsByDoc[docId];
            const docInfo = docExams[0]; // all exams share class, examType, etc.

            return (
              <TableContainer key={docId} component={Paper} sx={{ mb: 5 }}>
                <Box sx={{ p: 2 }}>
                  <b>Class:</b> {docInfo.standard?.standard} | <b>Section:</b>{" "}
                  {docInfo.class?.class_section} | <b>Exam Type:</b>{" "}
                  {docInfo.examType}
                </Box>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>
                        <b>Exam Date</b>
                      </TableCell>
                      <TableCell>
                        <b>Subject</b>
                      </TableCell>
                      <TableCell>
                        <b>Total Mark</b>
                      </TableCell>
                      <TableCell>
                        <b>Pass Mark</b>
                      </TableCell>
                      <TableCell align="right">
                        <b>View</b>
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {docExams.map((exam) => (
                      <TableRow key={exam._id}>
                        <TableCell>{formatDate(exam.exam_date)}</TableCell>
                        <TableCell>{exam.subject?.subject_name}</TableCell>
                        <TableCell>{exam.total_mark}</TableCell>
                        <TableCell>{exam.pass_mark}</TableCell>
                        <TableCell align="right">
                          <Button
                            component={Link}
                            to={`/teacher/examinations/${exam.class?._id}/${exam._id}`}
                            variant="contained"
                            color="primary"
                            size="small"
                          >
                            View
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            );
          })
      )}

      {/* Pagination */}
      {docIds.length > 0 && (
        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={docIds.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      )}
    </>
  );
}
