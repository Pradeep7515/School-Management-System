import React, { useEffect, useState } from "react";
import axios from "axios";
import Paper from "@mui/material/Paper";
import { baseApi } from "../../../environment";
import {
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
} from "@mui/material";
// 6:23:30
export default function ShowMeetings() {
  const [meetings, setMeetings] = useState([]);
  const [page, setPage] = React.useState(0);
  const [rowsPerPage, setRowsPerPage] = React.useState(5);

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0); // reset to first page when rows per page changes
  };

  const fetchAllMeetings = () => {
    axios
      .get(`${baseApi}/meeting/meeting`)
      .then((resp) => {
        console.log(resp.data.data);
        setMeetings(resp.data.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };
  useEffect(() => {
    fetchAllMeetings();
  }, []);
  return (
    <>
      <h1>Meetings</h1>

      <TableContainer component={Paper} sx={{ mt: 4 }}>
        <Table sx={{ minWidth: 650 }} aria-label="subjects table">
          <TableHead>
            <TableRow>
              <TableCell align="left">No</TableCell>
              <TableCell align="center">Title</TableCell>
              {/* <TableCell align="center">Type</TableCell> */}
              <TableCell align="center">Date</TableCell>
              <TableCell align="center">Start Time</TableCell>
              <TableCell align="center">End Time</TableCell>
              <TableCell align="center">Location</TableCell>
              <TableCell align="center">Agenda</TableCell>
              <TableCell align="center">Notes</TableCell>
              <TableCell align="right">Status</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {meetings
              .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
              .map((x) => (
                <TableRow
                  key={x._id}
                  sx={{ "&:last-child td, &:last-child th": { border: 0 } }}
                >
                  <TableCell align="left" component="th" scope="row">
                    {meetings.indexOf(x) + 1}
                  </TableCell>
                  <TableCell align="center" component="th" scope="row">
                    {x.title}
                  </TableCell>
                  {/* <TableCell align="center">{x.meeting_type}</TableCell> */}
                  <TableCell align="center">
                    {new Date(x.date).toLocaleDateString()}
                  </TableCell>
                  <TableCell align="center">
                    {" "}
                    {new Date(x.start_time).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </TableCell>
                  <TableCell align="center">
                    {new Date(x.end_time).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </TableCell>
                  <TableCell align="center">
                    {x.meeting_mode === "Offline"
                      ? "Room Number : "
                      : "Zoom Link : "}
                    {x.location}
                  </TableCell>
                  <TableCell align="center">{x.agenda}</TableCell>
                  <TableCell align="center">{x.notes}</TableCell>
                  <TableCell align="right">
                    <Button
                      sx={{
                        backgroundColor:
                          x.status === "Scheduled"
                            ? "orange"
                            : x.status === "Completed"
                            ? "green"
                            : x.status === "Cancelled"
                            ? "red"
                            : "gray",
                        borderRadius: "5px",
                        color: "white",
                        textTransform: "none",
                        fontWeight: 600,
                        width: "100px",
                      }}
                    >
                      {x.status}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>
        {/* ✅ Pagination Controller */}
        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={meetings.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </TableContainer>
    </>
  );
}
