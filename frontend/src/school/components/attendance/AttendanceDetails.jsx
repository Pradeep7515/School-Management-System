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
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { Button } from "@mui/material";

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

export default function AttendanceDetails() {
  const [present, setPresent] = useState(0);
  const [absent, setAbsent] = useState(0);
  const [attendanceData, setAttendanceData] = useState([]);
  const studentId = useParams().id;
  const navigate = useNavigate();
  const fetchAttendanceData = async () => {
    try {
      const response = await axios.get(`${baseApi}/attendance/${studentId}`);
      // console.log("Attendance Data", response.data.attendance);
      setAttendanceData(response.data.attendance);
      const presentCount = response.data.attendance.filter(
        (attendance) => attendance.status === "Present"
      ).length;
      const absentCount = response.data.attendance.filter(
        (attendance) => attendance.status === "Absent"
      ).length;
      setPresent(presentCount);
      setAbsent(absentCount);
    } catch (error) {
      console.log("Error In Fetch Student Attendance Data", error);
      navigate("/school/attendance");
    }
  };

  const converDate = (dataData) => {
    const date = new Date(dataData);
    return (
      date.getDate() + "-" + (+date.getMonth() + 1) + "-" + date.getFullYear()
    );
  };

  useEffect(() => {
    fetchAttendanceData();
  }, []);
  return (
    <>
      <Button variant="outlined" onClick={() => navigate(-1)}>
        <ArrowBackIcon /> Back
      </Button>
      <h1>Attendance Details</h1>
      <Grid container spacing={2}>
        <Grid size={6}>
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
          </Item>
        </Grid>
        <Grid size={6}>
          <Item>
            <TableContainer component={Paper}>
              <Table sx={{ minWidth: 650 }} aria-label="simple table">
                <TableHead>
                  <TableRow>
                    <TableCell align="center">Date</TableCell>
                    <TableCell align="center">Status</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {attendanceData.length > 0 ? (
                    attendanceData.map((attendance) => (
                      <TableRow
                        key={attendance._id}
                        sx={{
                          "&:last-child td, &:last-child th": { border: 0 },
                        }}
                      >
                        <TableCell align="center">
                          {converDate(attendance.date)}
                        </TableCell>
                        <TableCell align="center">
                          {attendance.status}
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={2} align="center">
                        No attendance records found
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Item>
        </Grid>
      </Grid>
    </>
  );
}
