import * as React from "react";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Paper from "@mui/material/Paper";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import axios from "axios";
import dayjs from "dayjs";
import { useState, useEffect } from "react";
import { baseApi } from "../../../environment";
import {
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  TablePagination,
} from "@mui/material";

export default function ShowExaminations() {
  const [examinations, setExaminations] = useState([]);
  const [selectedClass, setSelectedClass] = useState("");
  const [student, setStudent] = useState({});
  const [multiExaminations, setMultiExaminations] = useState([]);
  const [examType, setExamType] = useState("Class Exam"); // ✅ Added state for examType
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  // ✅ Fetch student details
  const fetchStudentDetails = async () => {
    try {
      const response = await axios.get(`${baseApi}/student/fetch-single`);
      setSelectedClass(response.data.student.student_class._id);
      setStudent(response.data.student);
      console.log("Student Data:", response.data.student);
    } catch (error) {
      console.log("Error fetching student details:", error);
    }
  };

  useEffect(() => {
    fetchStudentDetails();
  }, []);

  // ✅ Fetch single-exam timetables
  const fetchExaminations = async () => {
    try {
      if (selectedClass) {
        const response = await axios.get(
          `${baseApi}/examination/class/${selectedClass}`
        );
        setExaminations(response.data.data);
      }
    } catch (error) {
      console.log("ERROR -> Fetch Examinations:", error);
    }
  };

  // ✅ Fetch multi-exam timetables
  const fetchMultiExaminations = async () => {
    try {
      if (selectedClass) {
        const response = await axios.get(
          `${baseApi}/multiExam/class/${selectedClass}`
        );
        setMultiExaminations(response.data.data);
        console.log("Multi Examinations:", response.data.data);
      }
    } catch (error) {
      console.log("ERROR -> Fetch Multi Examinations:", error);
    }
  };

  useEffect(() => {
    fetchExaminations();
    fetchMultiExaminations();
  }, [selectedClass]);

  // ✅ Helper function
  const convertDate = (dateData) => {
    const date = new Date(dateData);
    return (
      date.getDate() + "-" + (+date.getMonth() + 1) + "-" + date.getFullYear()
    );
  };

  // ✅ Handle exam type change
  const handleExamTypeChange = (event) => {
    setExamType(event.target.value);
  };

  return (
    <>
      <FormControl fullWidth sx={{ mb: 2 }}>
        <InputLabel>Select Exam</InputLabel>
        <Select
          name="examType"
          value={examType}
          onChange={handleExamTypeChange}
        >
          {/* <MenuItem value="">Select Exam</MenuItem> */}
          <MenuItem value="Class Exam">Class Exam</MenuItem>
          <MenuItem value="Multi Exam">Multi Exam</MenuItem>
        </Select>
      </FormControl>

      {/* SINGLE EXAM TABLE - Only show when "Class Exam" is selected */}
      {examType === "Class Exam" && (
        <>
          <Typography variant="h4" sx={{ textAlign: "center", mb: 2 }}>
            Examinations of Your Class [{student.standard?.standard}-
            {student.student_class?.class_section}]
          </Typography>

          <TableContainer component={Paper} sx={{ mb: 5 }}>
            <Table sx={{ minWidth: 650 }} aria-label="single exam table">
              <TableHead>
                <TableRow>
                  <TableCell align="center">
                    <b>No</b>
                  </TableCell>
                  <TableCell align="center">
                    <b>Exam Date</b>
                  </TableCell>
                  <TableCell align="center">
                    <b>Subject</b>
                  </TableCell>
                  <TableCell align="center">
                    <b>Exam Type</b>
                  </TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {examinations.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} align="center">
                      No examinations found
                    </TableCell>
                  </TableRow>
                ) : (
                  examinations
                    .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                    .map((examination, index) => (
                      <TableRow key={examination._id}>
                        <TableCell align="center">{index + 1}</TableCell>
                        <TableCell align="center">
                          {convertDate(examination.examDate)}
                        </TableCell>
                        <TableCell align="center">
                          {examination.subject?.subject_name} (
                          {examination.subject?.subject_codename})
                        </TableCell>
                        <TableCell align="center">
                          {examination.examtype?.charAt(0).toUpperCase() +
                            examination.examtype?.slice(1).toLowerCase()}
                        </TableCell>
                      </TableRow>
                    ))
                )}
              </TableBody>
            </Table>

            {/* ✅ Pagination Controller */}
            <TablePagination
              rowsPerPageOptions={[2, 5, 10, 25]}
              component="div"
              count={examinations.length}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={handleChangePage}
              onRowsPerPageChange={handleChangeRowsPerPage}
            />
          </TableContainer>
        </>
      )}

      {/* MULTI EXAM TIMETABLES - Only show when "Multi Exam" is selected */}
      {examType === "Multi Exam" && (
        <>
          <Typography variant="h4" sx={{ textAlign: "center", mb: 2 }}>
            Multi Examinations of Your Class [{student.standard?.standard}-
            {student.student_class?.class_section}]
          </Typography>

          {multiExaminations.length === 0 ? (
            <Typography>No timetables found.</Typography>
          ) : (
            multiExaminations.map((t) => (
              <Paper key={t._id} sx={{ p: 3, mb: 4, boxShadow: 3 }}>
                <Typography variant="h5" sx={{ mb: 1 }}>
                  📘 Exam Time Table -{" "}
                  {t.examType?.charAt(0).toUpperCase() +
                    t.examType?.slice(1).toLowerCase()}
                </Typography>

                <Typography
                  variant="subtitle1"
                  sx={{ mb: 2, color: "text.secondary" }}
                >
                  Standard: <strong>{t.standard?.standard}</strong> | Class:{" "}
                  <strong>{t.class?.class_section}</strong>
                </Typography>

                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell align="center">Subject</TableCell>
                      <TableCell align="center">Exam Date</TableCell>
                      <TableCell align="center">Total Mark</TableCell>
                      <TableCell align="center">Pass Mark</TableCell>
                    </TableRow>
                  </TableHead>

                  <TableBody>
                    {t.exams.map((e, idx) => (
                      <TableRow key={`${t._id}-${idx}`}>
                        <TableCell align="center">
                          {e.subject?.subject_name}
                        </TableCell>
                        <TableCell align="center">
                          {dayjs(e.exam_date).format("DD-MM-YYYY")}
                        </TableCell>
                        <TableCell align="center">{e.total_mark}</TableCell>
                        <TableCell align="center">{e.pass_mark}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Paper>
            ))
          )}
        </>
      )}
    </>
  );
}
