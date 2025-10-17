import React, { useEffect, useState } from "react";
import axios from "axios";
import { baseApi } from "../../../environment";
import Paper from "@mui/material/Paper";
import Box from "@mui/material/Box";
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
import { useParams } from "react-router-dom";
import { TablePagination, TextField } from "@mui/material";
export default function StudentResult() {
  const { classId, examinationId } = useParams();

  const [students, setStudents] = useState([]);
  const [assignmentStatus, setAssignmentStatus] = useState({}); // current selected
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");
  const [submitting, setSubmitting] = useState(false);

  const handleMessageClose = () => setMessage("");
  const [page, setPage] = React.useState(0);
  const [rowsPerPage, setRowsPerPage] = React.useState(5);

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0); // reset to first page when rows per page changes
  };

  // Update local selection
  const handleAssignment = (studentId, mark) => {
    // Allow empty string to let user clear the field
    if (mark === "") {
      setAssignmentStatus((prev) => ({ ...prev, [studentId]: "" }));
      return;
    }
    // Accept only numeric inputs (integer or decimal); ignore invalid keystrokes
    const isNumeric = /^\d+(\.\d+)?$/.test(mark);
    if (!isNumeric) return;
    setAssignmentStatus((prev) => ({ ...prev, [studentId]: mark }));
  };

  // Submit all students' statuses
  const handleSubmitAssignment = async () => {
    try {
      if (submitting) return;
      setSubmitting(true);
      // Build mark payload to match backend: { mark: [{ studentId, mark }] }
      const mark = students
        .map((student) => {
          const raw = assignmentStatus[student._id];
          const parsed =
            raw === "" || raw === undefined ? undefined : Number(raw);
          // Guard invalid numbers and negatives
          if (parsed === undefined || Number.isNaN(parsed) || parsed < 0) {
            return undefined;
          }
          return parsed !== undefined
            ? { studentId: student._id, mark: parsed }
            : undefined;
        })
        .filter(Boolean);

      if (mark.length === 0) {
        setMessage("No marks to submit");
        setMessageType("info");
        return;
      }

      await axios.post(
        `${baseApi}/examination/mark/${classId}/${examinationId}`,
        { mark }
      );

      setMessage("Marks submitted/updated successfully");
      setMessageType("success");
    } catch (error) {
      console.log("Error submitting assignment statuses", error);
      setMessage(
        error.response?.data?.message || "Error submitting assignment"
      );
      setMessageType("error");
    } finally {
      setSubmitting(false);
    }
  };

  //Fetch exam by subject
  const fetchExamsBySubject = async () => {
    try {
      const examRes = await axios.get(`${baseApi}/examination/subject`, {
        params: { subjectId: subjectId },
      });
      setExams(examRes.data.data);
      console.log("exams", examRes.data.data);
    } catch (error) {
      console.log("Error fetching exams by subject", error);
    }
  };

  // Fetch students and their persisted assignment statuses
  const fetchStudentsAndStatuses = async () => {
    try {
      const studentRes = await axios.get(`${baseApi}/student/all`, {
        params: { student_class: classId },
      });

      const statusRes = await axios.get(
        `${baseApi}/examination/check/${classId}/${examinationId}`
      );

      const existingStatuses = statusRes.data.examinationStatuses || [];

      setStudents(studentRes.data.data);

      studentRes.data.data.forEach((student) => {
        const existingStatus = existingStatuses.find(
          (s) => String(s.student) === String(student._id)
        );
        handleAssignment(
          student._id,
          existingStatus ? existingStatus.mark : ""
        );
      });
    } catch (error) {
      console.log("error -> checking assignment", error);
    }
  };

  useEffect(() => {
    fetchStudentsAndStatuses();
    fetchExamsBySubject();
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
                  <b>Mark</b>
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {students
                .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                .map((student) => {
                  return (
                    <TableRow key={student._id}>
                      <TableCell>
                        {student.first_name} {student.last_name}
                      </TableCell>
                      <TableCell align="center">{student.student_id}</TableCell>
                      <TableCell align="right">
                        <TextField
                          type="text"
                          inputProps={{ inputMode: "decimal" }}
                          value={assignmentStatus[student._id] ?? ""}
                          onChange={(e) =>
                            handleAssignment(student._id, e.target.value)
                          }
                          error={
                            assignmentStatus[student._id] !== undefined &&
                            assignmentStatus[student._id] !== "" &&
                            (Number.isNaN(
                              Number(assignmentStatus[student._id])
                            ) ||
                              Number(assignmentStatus[student._id]) < 0)
                          }
                          helperText={
                            assignmentStatus[student._id] !== undefined &&
                            assignmentStatus[student._id] !== "" &&
                            (Number.isNaN(
                              Number(assignmentStatus[student._id])
                            ) ||
                              Number(assignmentStatus[student._id]) < 0)
                              ? "Enter a non-negative number"
                              : ""
                          }
                        />
                      </TableCell>
                    </TableRow>
                  );
                })}
            </TableBody>
          </Table>
          <Box sx={{ p: 2, textAlign: "center" }}>
            <Button
              variant="contained"
              onClick={handleSubmitAssignment}
              disabled={submitting}
            >
              {submitting ? "Submitting..." : "Submit Marks"}
            </Button>
          </Box>
          {/* ✅ Pagination Controller */}
          <TablePagination
            rowsPerPageOptions={[5, 10, 25]}
            component="div"
            count={students.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
          />
        </TableContainer>
      ) : (
        <Alert icon={<CheckIcon fontSize="inherit" />} severity="error">
          No students found in this class.
        </Alert>
      )}
    </>
  );
}
