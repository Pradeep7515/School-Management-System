import React from "react";
import axios from "axios";
import { baseApi } from "../../../environment";
import { Link, useParams } from "react-router-dom";
import {
  Box,
  Button,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
export default function AssignmentStudentDetails() {
  const ClassId = useParams().id;

  const [studentDetails, setStudentDetails] = React.useState(null);
  const fetchStudentDetails = async () => {
    try {
      const response = await axios.get(
        `${baseApi}/student/fetch-class/${ClassId}`
      );
      console.log("response.data.data", response.data.data);
      setStudentDetails(response.data.data);
    } catch (error) {
      console.log(error);
    }
  };

  const handleActive = async (studentId, currentStatus) => {
    try {
      const newStatus = currentStatus === "completed" ? "pending" : "completed";
      const resp = await axios.patch(
        `${baseApi}/assignment/status/${studentId}`,
        {
          status: newStatus,
        }
      );
      if (resp.data.success) {
        setMessage(resp.data.message);
        setMessageType("success");
        setStudentDetails((prev) =>
          prev.map((s) =>
            s._id === studentId ? { ...s, status: newStatus } : s
          )
        );
      }
    } catch (error) {
      console.error(error);
      setMessage("Failed to update status");
      setMessageType("error");
    }
  };

  React.useEffect(() => {
    fetchStudentDetails();
  }, []);
  return (
    <>
      <Box
        sx={{
          display: "flex",
          justifyContent: "flex-start",
          alignItems: "center",
          mb: "20px",
        }}
      >
        <ArrowBackIcon sx={{ mr: "10px" }} />
        <Link to="/teacher/assignments">Back to Assignment</Link>
      </Box>
      <Box sx={{ mt: "20px" }}>
        <Typography variant="h2" sx={{ textAlign: "center" }}>
          Student Details
        </Typography>
        <TableContainer component={Paper}>
          <Table sx={{ minWidth: 650 }} aria-label="simple table">
            <TableHead>
              <TableRow>
                <TableCell align="left">
                  <b>Student Name</b>
                </TableCell>
                <TableCell align="center">
                  <b>Student ID</b>
                </TableCell>
                <TableCell align="right">
                  <b>Action</b>
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {studentDetails &&
                studentDetails.map((student) => (
                  <TableRow
                    key={student._id}
                    sx={{ "&:last-child td, &:last-child th": { border: 0 } }}
                  >
                    <TableCell align="left" component="th" scope="row">
                      {student.first_name} {student.last_name}
                    </TableCell>
                    <TableCell align="center">{student.student_id}</TableCell>
                    <TableCell align="right">
                      <Button
                        variant="contained"
                        color={
                          student.status === "completed" ? "success" : "error"
                        }
                        onClick={() =>
                          handleActive(student._id, student.status)
                        }
                        sx={{ marginRight: 1 }}
                      >
                        {student.status === "completed"
                          ? "Completed"
                          : "Pending"}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
    </>
  );
}
