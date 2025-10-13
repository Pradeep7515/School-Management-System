import * as React from "react";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Paper from "@mui/material/Paper";
import Box from "@mui/material/Box";
import axios from "axios";
import { baseApi } from "../../../environment";

import { useState, useEffect } from "react";
import Typography from "@mui/material/Typography";

export default function ExaminationsStudent() {
  const [examinations, setExaminations] = useState([]);
  const [selectedClass, setSelectedClass] = useState("");
  const [classes, setClasses] = useState([]);

  const fetchStudentDetails = async () => {
    try {
      const response = await axios.get(`${baseApi}/student/fetch-single`);
      // console.log(response.data.student);
      setSelectedClass(response.data.student.student_class._id);
      setClasses(response.data.student);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchStudentDetails();
  }, []);

  const fetchExaminations = async () => {
    try {
      if (selectedClass) {
        const response = await axios.get(
          `${baseApi}/examination/class/${selectedClass}`
        );
        setExaminations(response.data.data);
      }
    } catch (error) {
      console.log("ERROR-> Seveing Fetch Examinations", error);
    }
  };

  const converDate = (dateData) => {
    const date = new Date(dateData);
    return (
      date.getDate() + "-" + (+date.getMonth() + 1) + "-" + date.getFullYear()
    );
  };

  useEffect(() => {
    fetchExaminations();
  }, [selectedClass]);
  return (
    <>
      <Typography variant="h4">
        Examinations of Your Class [
        {classes.standard?.standard +
          "-" +
          classes.student_class?.class_section}
        ]
      </Typography>
      <TableContainer component={Paper}>
        <Table sx={{ minWidth: 650 }} aria-label="simple table">
          <TableHead>
            <TableRow>
              <TableCell align="left">
                <b>No</b>
              </TableCell>
              <TableCell align="center">
                <b>Exam Date</b>
              </TableCell>
              <TableCell align="center">
                <b>Subject</b>
              </TableCell>
              <TableCell align="right">
                <b>Exam Type</b>
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {examinations.length === 0 ? (
              <TableRow>
                <TableCell colSpan={3} align="center">
                  No examinations found
                </TableCell>
              </TableRow>
            ) : (
              examinations.map((examination) => (
                <TableRow
                  key={examination._id}
                  sx={{ "&:last-child td, &:last-child th": { border: 0 } }}
                >
                  <TableCell align="left" component="th" scope="row">
                    {examinations.indexOf(examination) + 1}
                  </TableCell>
                  <TableCell align="center" component="th" scope="row">
                    {converDate(examination.examDate)}
                  </TableCell>
                  <TableCell align="center">
                    {examination.subject?.subject_name} (
                    {examination.subject?.subject_codename})
                  </TableCell>
                  <TableCell align="right">{examination.examtype}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </>
  );
}
