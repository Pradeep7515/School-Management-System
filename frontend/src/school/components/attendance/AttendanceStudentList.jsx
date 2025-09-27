import * as React from "react";
import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import axios from "axios";

import MessageSnackbar from "../../../basc utility components/snackbar/MessageSnackbar";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import { baseApi } from "../../../environment.js";
import TablePagination from "@mui/material/TablePagination"; // add this
import DeleteIcon from "@mui/icons-material/Delete";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Paper from "@mui/material/Paper";
import { styled } from "@mui/material/styles";
import Grid from "@mui/material/Grid";
import Attendee from "./Attendee.jsx";
import { Link } from "react-router-dom";

const Item = styled(Paper)(({ theme }) => ({
  backgroundColor: "#fff",
  ...theme.typography.body2,
  padding: theme.spacing(1),
  textAlign: "center",
  color: (theme.vars ?? theme).palette.text.secondary,
  ...theme.applyStyles("dark", {
    backgroundColor: "#1A2027",
  }),
}));

export default function AttendanceStudentList() {
  const [classes, setClasses] = React.useState([]);

  const [message, setMessage] = React.useState("");
  const [messageType, setMessageType] = React.useState("success");

  const handleMessageClose = () => {
    setMessage("");
  };

  const handleMessage = (message, type) => {
    setMessage(message);
    setMessageType(type);
  };

  const [page, setPage] = React.useState(0);
  const [rowsPerPage, setRowsPerPage] = React.useState(5);

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0); // reset to first page when rows per page changes
  };

  // fetch class data
  const fetchClasses = async () => {
    try {
      await axios.get(`${baseApi}/class/all`).then((resp) => {
        setClasses(resp.data.data);
      });
    } catch (error) {
      console.log(error);
    }
  };
  const [params, setParams] = React.useState({});
  const [selectedClass, setSelectedClass] = React.useState(null);
  const handleClass = (e) => {
    setSelectedClass(e.target.value);
    setParams((prevParams) => ({
      ...prevParams,
      student_class: e.target.value || "",
    }));
  };
  const handleSearch = (e) => {
    setParams((prevParams) => ({
      ...prevParams,
      search: e.target.value || "",
    }));
  };

  const [students, setStudents] = React.useState([]);

  const fetchStudents = () => {
    axios
      .get(`${baseApi}/student/all`, { params })
      .then((resp) => {
        setStudents(resp.data.data);
        fetchAttendanceForStudents(resp.data.data);
      })
      .catch((error) => {
        console.log(error);
      });
  };

  const [attendanceData, setAttendanceData] = React.useState({});
  const fetchAttendanceForStudents = async (studentList) => {
    const attendancePromises = studentList.map((student) =>
      fetchAttendanceForStudent(student._id)
    );
    const results = await Promise.all(attendancePromises);
    const updatedAttendanceData = {};
    results.forEach(({ studentId, attendancePercentage }) => {
      updatedAttendanceData[studentId] = attendancePercentage;
    });
    setAttendanceData(updatedAttendanceData);
  };

  const fetchAttendanceForStudent = async (studentId) => {
    try {
      const response = await axios.get(`${baseApi}/attendance/${studentId}`);
      const attendanceRecords = response.data.attendance;
      const totalClasses = attendanceRecords.length;
      const presentCount = attendanceRecords.filter(
        (records) => records.status === "Present"
      ).length;
      const attendancePercentage =
        totalClasses > 0 ? (presentCount / totalClasses) * 100 : 0;
      return { studentId, attendancePercentage };
    } catch (error) {
      console.log(`Error fetching attendance for student ${studentId}`, error);
      return { studentId, attendancePercentage: 0 };
    }
  };

  // const fetchAttendanceForStudent = async (studentId) => {
  //   try {
  //     const response = await axios.get(`${baseApi}/attendance/${studentId}`);
  //     // Handle both array and wrapped data
  //     const attendanceRecords = Array.isArray(response.data)
  //       ? response.data
  //       : Array.isArray(response.data.attendance)
  //       ? response.data.attendance
  //       : [];

  //     const totalClasses = attendanceRecords.length;
  //     const presentCount = attendanceRecords.filter(
  //       (records) => records.status === "Present"
  //     ).length;

  //     const attendancePercentage =
  //       totalClasses > 0 ? (presentCount / totalClasses) * 100 : 0;
  //     console.log(
  //       "Attendance Percentage",
  //       response.data.attendance,
  //       presentCount,
  //       totalClasses
  //     );

  //     return { studentId, attendancePercentage };
  //   } catch (error) {
  //     console.log(`Error fetching attendance for student ${studentId}`, error);
  //     return { studentId, attendancePercentage: 0 };
  //   }
  // };

  React.useEffect(() => {
    fetchClasses();
  }, []);

  React.useEffect(() => {
    fetchStudents();
  }, [params]);

  React.useEffect(() => {
    fetchAttendanceForStudents(students);
  }, [students]);

  return (
    <>
      <Box
        component={"div"}
        sx={{
          height: "100%",
          paddingTop: "60px",
          paddingBottom: "60px",
        }}
      >
        {message && (
          <MessageSnackbar
            message={message}
            type={messageType}
            handleClose={handleMessageClose}
          />
        )}
        <Typography
          variant="h2"
          sx={{ textAlign: "center", fontWeight: "400" }}
        >
          Student Attendance
        </Typography>

        <Grid container spacing={2}>
          <Grid size={{ xs: 6, md: 4 }}>
            <Item>
              <Box
                component={"div"}
                sx={{
                  display: "flex",
                  flexDirection: "row",
                  justifyContent: "center",
                  marginTop: "40px",
                }}
              >
                <TextField
                  label="Search"
                  value={params.search ? params.search : ""}
                  onChange={(e) => handleSearch(e)}
                />

                <FormControl sx={{ width: "180px", ml: "10px" }}>
                  <InputLabel id="demo-simple-select-label">
                    Student Class
                  </InputLabel>
                  <Select
                    label="Student Class"
                    value={params.student_class ? params.student_class : ""}
                    onChange={(e) => {
                      handleClass(e);
                    }}
                  >
                    <MenuItem value="">Select class</MenuItem>
                    {classes &&
                      classes.map((x) => {
                        return (
                          <MenuItem key={x.id} value={x._id}>
                            {x.class_text} ({x.class_num})
                          </MenuItem>
                        );
                      })}
                  </Select>
                </FormControl>
              </Box>

              <Box>
                {selectedClass && (
                  <Attendee
                    classId={selectedClass}
                    handleMessage={handleMessage}
                    message={message}
                  />
                )}
              </Box>
            </Item>
          </Grid>
          <Grid size={{ xs: 6, md: 8 }}>
            <Item>
              <TableContainer component={Paper}>
                <Table sx={{ minWidth: 650 }} aria-label="simple table">
                  <TableHead>
                    <TableRow>
                      <TableCell>Name</TableCell>
                      <TableCell align="right">Gender</TableCell>
                      <TableCell align="right">Guardian Phone</TableCell>
                      <TableCell align="right">Class</TableCell>
                      <TableCell align="right">Percentage</TableCell>
                      <TableCell align="right">View</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {students &&
                      students
                        .slice(
                          page * rowsPerPage,
                          page * rowsPerPage + rowsPerPage
                        )
                        .map((student) => (
                          <TableRow
                            key={student._id}
                            sx={{
                              "&:last-child td, &:last-child th": { border: 0 },
                            }}
                          >
                            <TableCell component="th" scope="row">
                              {student.first_name + " " + student.last_name}
                            </TableCell>
                            <TableCell align="right">
                              {student.gender}
                            </TableCell>
                            <TableCell align="right">{student.phone}</TableCell>
                            <TableCell align="right">
                              {student.student_class.class_text}
                            </TableCell>
                            <TableCell align="right">
                              {attendanceData[student._id] !== undefined
                                ? attendanceData[student._id].toFixed(2) + "%"
                                : "No Data"}
                            </TableCell>
                            <TableCell align="right">
                              <Link to={`/school/attendance/${student._id}`}>
                                Details
                              </Link>
                            </TableCell>
                          </TableRow>
                        ))}
                  </TableBody>
                </Table>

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
            </Item>
          </Grid>
        </Grid>
      </Box>
    </>
  );
}
