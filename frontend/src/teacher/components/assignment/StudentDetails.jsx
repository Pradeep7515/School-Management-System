import React, { useEffect, useState } from "react";
import axios from "axios";
import { baseApi } from "../../../environment";
import Paper from "@mui/material/Paper";
import Box from "@mui/material/Box";
import FormControl from "@mui/material/FormControl";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import InputLabel from "@mui/material/InputLabel";
import Alert from "@mui/material/Alert";
import CheckIcon from "@mui/icons-material/Check";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Button from "@mui/material/Button";
import MessageSnackbar from "../../../basc utility components/snackbar/MessageSnackbar";
import { useNavigate, useParams } from "react-router-dom";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";

export default function AssignmentStudentDetails() {
  const { classId, assignmentId } = useParams();

  const [students, setStudents] = useState([]);
  const [assignmentStatus, setAssignmentStatus] = useState({}); // current selected
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");

  const handleMessageClose = () => setMessage("");
  const navigate = useNavigate();

  // Update local selection
  const handleAssignment = (studentId, status) => {
    setAssignmentStatus((prev) => ({ ...prev, [studentId]: status }));
  };

  // // Submit a single student's assignment status
  // const singleStudentAssignment = async (studentId, status) => {
  //   try {
  //     const response = await axios.post(
  //       `${baseApi}/assignment/mark/${classId}/${assignmentId}`,
  //       { studentId, status }
  //     );
  //     return response.data.newAssignmentStatus;
  //   } catch (error) {
  //     console.error("Error marking assignment:", error);
  //     throw error;
  //   }
  // };

  // Submit all students' statuses
  const handleSubmitAssignment = async () => {
    try {
      const statuses = students.map((student) => ({
        studentId: student._id,
        status: assignmentStatus[student._id],
      }));

      if (statuses.length === 0) {
        setMessage("No changes to submit");
        setMessageType("info");
        return;
      }

      await axios.post(
        `${baseApi}/assignment/mark/${classId}/${assignmentId}`,
        {
          statuses,
          date: new Date(),
        }
      );

      setMessage("Assignment statuses submitted successfully");
      setMessageType("success");
    } catch (error) {
      console.log("Error submitting assignment statuses", error);
      setMessage(
        error.response?.data?.message || "Error submitting assignment"
      );
      setMessageType("error");
    }
  };

  // Fetch students and their persisted assignment statuses
  const fetchStudentsAndStatuses = async () => {
    try {
      const studentRes = await axios.get(`${baseApi}/student/all`, {
        params: { student_class: classId },
      });

      const statusRes = await axios.get(
        `${baseApi}/assignment/check/${classId}/${assignmentId}`
      );

      const existingStatuses = statusRes.data.assignmentStatuses || [];

      setStudents(studentRes.data.data);

      studentRes.data.data.forEach((student) => {
        const existingStatus = existingStatuses.find(
          (s) => String(s.student) === String(student._id)
        );
        handleAssignment(
          student._id,
          existingStatus ? existingStatus.status : "Pending"
        );
      });
    } catch (error) {
      console.log("error -> checking assignment", error);
    }
  };

  useEffect(() => {
    fetchStudentsAndStatuses();
  }, [message]);

  return (
    <>
      {message && (
        <MessageSnackbar
          message={message}
          messageType={messageType}
          handleClose={handleMessageClose}
        />
      )}

      <Box sx={{ p: 2 }}>
        <Button
          variant="outlined"
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate(-1)}
        >
          Back
        </Button>
      </Box>

      {students.length > 0 ? (
        <TableContainer component={Paper}>
          <Table sx={{ minWidth: 650 }} aria-label="student table">
            <TableHead>
              <TableRow>
                <TableCell>
                  <b>Student Name</b>
                </TableCell>
                <TableCell align="center">
                  <b>Student ID</b>
                </TableCell>
                <TableCell align="right">
                  <b>Status</b>
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {students.map((student) => {
                const status = assignmentStatus[student._id] || "Pending";
                const isCompleted = status === "Completed";

                return (
                  <TableRow key={student._id}>
                    <TableCell>
                      {student.first_name} {student.last_name}
                    </TableCell>
                    <TableCell align="center">{student.student_id}</TableCell>
                    <TableCell align="right">
                      <FormControl sx={{ minWidth: "210px" }}>
                        <InputLabel>Status</InputLabel>
                        <Select
                          value={status}
                          onChange={(e) =>
                            handleAssignment(student._id, e.target.value)
                          }
                          disabled={isCompleted} // ✅ Disable if Completed
                        >
                          <MenuItem value="Completed">Completed</MenuItem>
                          <MenuItem value="Pending">Pending</MenuItem>
                        </Select>
                      </FormControl>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
          <Box sx={{ p: 2, textAlign: "center" }}>
            <Button variant="contained" onClick={handleSubmitAssignment}>
              Submit Assignment
            </Button>
          </Box>
        </TableContainer>
      ) : (
        <Alert icon={<CheckIcon fontSize="inherit" />} severity="error">
          No students found in this class.
        </Alert>
      )}
    </>
  );
}
