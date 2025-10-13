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
import { CircularProgress } from "@mui/material";

export default function AttendanceTeacher() {
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState("");
  const [message, setMessage] = React.useState("");
  const [messageType, setMessageType] = React.useState("success");
  const [loading, setLoading] = React.useState(false);
  const handleMessageClose = () => {
    setMessage("");
  };

  const [attendanceStatus, setAttendanceStatus] = useState([]);
  const handleAttendance = (studentId, status) => {
    setAttendanceStatus((prevStatus) => ({
      ...prevStatus,
      [studentId]: status,
    }));
  };

  const singleStudentAttendance = async (studentId, status) => {
    try {
      const response = await axios.post(`${baseApi}/attendance/mark`, {
        studentId,
        status,
        date: new Date(),
        classId: selectedClass,
      });
    } catch (error) {
      console.log("error -> marking attendance", error);
    }
  };
  const handleSubmitAttendance = async () => {
    try {
      setLoading(true);
      if (attendanceChecked) {
        setMessage("Attendance already marked");
        setMessageType("error");
        setLoading(false);
        return;
      }
      await Promise.all(
        students.map((student) =>
          singleStudentAttendance(student._id, attendanceStatus[student._id])
        )
      );
      setMessage("Attendance Submited successfully");
      setMessageType("success");
      setLoading(false);
    } catch (error) {
      console.log("error -> marking all submit attendance", error);
      setMessage(error.response?.data?.message || "Error marking attendance");
      setMessageType("error");
      setLoading(false);
    }
  };

  const fetchAttendeeClass = async () => {
    try {
      const response = await axios.get(`${baseApi}/class/attendee`);
      // console.log("response.data.data", response.data.data);
      setClasses(response.data.data);
      if (response.data.data.length > 0) {
        setSelectedClass(response.data.data[0]._id);
        // console.log("selectedClass", selectedClass);
      }
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchAttendeeClass();
  }, []);
  const [attendanceChecked, setattendanceChecked] = useState(false);

  const [students, setStudents] = React.useState([]);

  const checkAttendanceAndFetchStudents = async () => {
    try {
      if (selectedClass) {
        const responseStudent = await axios.get(`${baseApi}/student/all`, {
          params: { student_class: selectedClass },
        });
        const responseCheck = await axios.get(
          `${baseApi}/attendance/check/${selectedClass}`
        );
        // console.log("Check attendance", responseCheck.data);
        if (!responseCheck.data.attendanceTaken) {
          setStudents(responseStudent.data.data);
          // console.log("Students", responseStudent.data.data);
          responseStudent.data.data.forEach((student) => {
            handleAttendance(student._id, "Present");
          });
        } else {
          setattendanceChecked(true);
        }
      }
    } catch (error) {
      console.log("error -> checking attendance", error);
    }
  };

  useEffect(() => {
    checkAttendanceAndFetchStudents();
  }, [selectedClass, message, attendanceChecked]);
  return (
    <>
      {message && (
        <MessageSnackbar
          message={message}
          messageType={messageType}
          handleClose={handleMessageClose}
        />
      )}
      {classes.length > 0 ? (
        <Paper sx={{ mb: "20px" }}>
          <Box>
            <Alert icon={<CheckIcon fontSize="inherit" />} severity="success">
              You are attendee of {classes.length} classes
            </Alert>
            <FormControl sx={{ minWidth: "210px", mt: "10px" }}>
              <InputLabel id="demo-simple-select-label">
                Student Class
              </InputLabel>
              <Select
                label="Student Class"
                onChange={(e) => {
                  setSelectedClass(e.target.value);
                  setattendanceChecked(false);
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
      ) : (
        <Alert icon={<CheckIcon fontSize="inherit" />} severity="error">
          You are not attendee of any classes.
        </Alert>
      )}
      {loading ? (
        <div style={{ textAlign: "center", padding: "20px" }}>
          <CircularProgress />
        </div>
      ) : students.length > 0 ? (
        <TableContainer component={Paper}>
          <Table sx={{ minWidth: 650 }} aria-label="simple table">
            <TableHead>
              <TableRow>
                <TableCell align="right">
                  <b>Name</b>
                </TableCell>
                <TableCell align="right">
                  <b>Action</b>
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {students.map((student) => (
                <TableRow
                  key={student._id}
                  sx={{ "&:last-child td, &:last-child th": { border: 0 } }}
                >
                  <TableCell align="right" component="th" scope="row">
                    {student.first_name + " " + student.last_name}
                  </TableCell>
                  <TableCell align="right">
                    <FormControl sx={{ minWidth: "210px", mt: "10px" }}>
                      <InputLabel id="demo-simple-select-label">
                        Attendance
                      </InputLabel>
                      <Select
                        label="Attendance"
                        value={attendanceStatus[student._id] || ""}
                        onChange={(e) =>
                          handleAttendance(student._id, e.target.value)
                        }
                      >
                        <MenuItem value="Present">Present</MenuItem>
                        <MenuItem value="Absent">Absent</MenuItem>
                      </Select>
                    </FormControl>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <Button variant="contained" onClick={handleSubmitAttendance}>
            Take Attendance
          </Button>
        </TableContainer>
      ) : (
        <Alert icon={<CheckIcon fontSize="inherit" />} severity="error">
          {attendanceChecked
            ? "Attendance already taken for this class."
            : "No students found in this class."}
        </Alert>
      )}
    </>
  );
}
