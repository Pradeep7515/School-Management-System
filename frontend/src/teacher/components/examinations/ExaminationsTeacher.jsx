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
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import FormControl from "@mui/material/FormControl";
import Select from "@mui/material/Select";
import { useState, useEffect } from "react";
import { Button } from "@mui/material";
import { Link } from "react-router-dom";

export default function ExaminationsTeacher() {
  const [examinations, setExaminations] = useState([]);
  const [selectedClass, setSelectedClass] = useState("");

  const [classes, setClasses] = useState([]);

  const fetchClasses = async () => {
    try {
      const response = await axios.get(`${baseApi}/class/all`);
      setClasses(response.data.data);
      setSelectedClass(response.data.data[0]._id);
    } catch (error) {
      console.log(error);
    }
  };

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
    fetchClasses();
  }, []);

  useEffect(() => {
    fetchExaminations();
  }, [selectedClass]);
  return (
    <>
      <Paper sx={{ mb: "20px" }}>
        <Box>
          <FormControl sx={{ minWidth: "210px", mt: "10px" }}>
            <InputLabel id="demo-simple-select-label">Student Class</InputLabel>
            <Select
              label="Student Class"
              onChange={(e) => {
                setSelectedClass(e.target.value);
              }}
              value={selectedClass}
            >
              <MenuItem value="">Select class</MenuItem>
              {classes &&
                classes.map((x) => {
                  return (
                    <MenuItem key={x.id} value={x._id}>
                      {x.class_standard?.standard} ({x.class_section})
                    </MenuItem>
                  );
                })}
            </Select>
          </FormControl>
        </Box>
      </Paper>

      <TableContainer component={Paper}>
        <Table sx={{ minWidth: 650 }} aria-label="simple table">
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
                <b>Views</b>
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {examinations.length <= 0 ? (
              <TableRow>
                <TableCell colSpan={4} align="center">
                  No Examinations Found
                </TableCell>
              </TableRow>
            ) : (
              examinations.map((examination) => (
                <TableRow
                  key={examination._id}
                  sx={{ "&:last-child td, &:last-child th": { border: 0 } }}
                >
                  <TableCell component="th" scope="row">
                    {converDate(examination.examDate)}
                  </TableCell>
                  <TableCell>
                    {examination.subject?.subject_name} (
                    {examination.subject?.subject_codename})
                  </TableCell>
                  <TableCell>{examination.examtype}</TableCell>
                  <TableCell align="right">
                    <Button
                      component={Link}
                      to={`/teacher/examinations/${examination.class?._id}/${examination._id}`}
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
      </TableContainer>
    </>
  );
}
