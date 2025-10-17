import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { baseApi } from "../../../environment";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Grid from "@mui/material/Grid";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Paper from "@mui/material/Paper";
import { styled } from "@mui/material/styles";
import { PieChart } from "@mui/x-charts/PieChart";
import Alert from "@mui/material/Alert";
import { TablePagination } from "@mui/material";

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

export default function AttendanceStudent() {
  const [present, setPresent] = useState(0);
  const [absent, setAbsent] = useState(0);
  const [attendanceData, setAttendanceData] = useState([]);
  const [studentId, setStudentId] = useState("");
  const [page, setPage] = React.useState(0);
  const [rowsPerPage, setRowsPerPage] = React.useState(5);

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0); // reset to first page when rows per page changes
  };
  const fetchAttendanceData = async () => {
    try {
      const response = await axios.get(`${baseApi}/attendance/${studentId}`);
      // console.log("Attendance Data", response.data.attendance);
      setAttendanceData(response.data.attendance);

      response.data.attendance.forEach((attendance) => {
        if (attendance.status === "Present") {
          setPresent((prev) => prev + 1);
        } else {
          setAbsent((prev) => prev + 1);
        }
      });
    } catch (error) {
      console.log("Error In Fetch Student Attendance Data", error);
    }
  };

  const converDate = (dateData) => {
    const date = new Date(dateData);
    return (
      date.getDate() + "-" + (+date.getMonth() + 1) + "-" + date.getFullYear()
    );
  };

  const fetchStudentDetails = async () => {
    try {
      const response = await axios.get(`${baseApi}/student/fetch-single`);
      // console.log(response.data.student);
      setStudentId(response.data.student._id);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchStudentDetails();
  }, []);

  useEffect(() => {
    if (studentId) {
      fetchAttendanceData();
    }
  }, [studentId]);
  return (
    <>
      <h1>Attendance Details</h1>
      {attendanceData.length === 0 && (
        <Alert severity="info">No Student Attendance records found.</Alert>
      )}
      {attendanceData.length > 0 && (
        <Grid
          container
          spacing={2}
          sx={{
            display: "flex",
            justifyContent: "space-around",
            alignItems: "center",
            mt: 3,
          }}
        >
          <Grid item xs={12} md={6}>
            <Item>
              <PieChart
                series={[
                  {
                    data: [
                      {
                        id: 0,
                        value: present,
                        label: "Present",
                      },
                      {
                        id: 1,
                        value: absent,
                        label: "Absent",
                      },
                    ],
                  },
                ]}
                width={200}
                height={200}
              />
              <div className="mt-4 flex justify-center gap-4 text-sm text-gray-600">
                <span className="flex items-center gap-2">
                  <span className="w-3 h-3 bg-green-500 rounded-full"></span>
                  Present: {present}
                </span>
                <span className="flex items-center gap-2">
                  <span className="w-3 h-3 bg-red-500 rounded-full"></span>
                  Absent: {absent}
                </span>
              </div>
            </Item>
          </Grid>
          <Grid item xs={12} md={6}>
            <Item>
              <TableContainer component={Paper}>
                <Table sx={{ minWidth: 650 }} aria-label="simple table">
                  <TableHead>
                    <TableRow>
                      <TableCell>Date</TableCell>
                      <TableCell align="right">Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {attendanceData &&
                      attendanceData
                        .slice(page * rowsPerPage, (page + 1) * rowsPerPage)
                        .map((attendance) => (
                          <TableRow
                            key={attendance._id}
                            sx={{
                              "&:last-child td, &:last-child th": { border: 0 },
                            }}
                          >
                            <TableCell component="th" scope="row">
                              {converDate(attendance.date)}
                            </TableCell>
                            <TableCell align="right">
                              {attendance.status}
                            </TableCell>
                          </TableRow>
                        ))}
                  </TableBody>
                </Table>
                {/* ✅ Pagination Controller */}
                <TablePagination
                  rowsPerPageOptions={[2, 5, 10, 25]}
                  component="div"
                  count={attendanceData.length}
                  rowsPerPage={rowsPerPage}
                  page={page}
                  onPageChange={handleChangePage}
                  onRowsPerPageChange={handleChangeRowsPerPage}
                />
              </TableContainer>
            </Item>
          </Grid>
        </Grid>
      )}
    </>
  );
}
