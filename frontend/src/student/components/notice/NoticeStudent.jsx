import React, { useEffect, useState } from "react";
import Typography from "@mui/material/Typography";
import axios from "axios";
import Paper from "@mui/material/Paper";
import { baseApi } from "../../../environment";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
} from "@mui/material";
// 6:23:30
export default function NoticeStudent() {
  const [notices, setNotices] = useState([]);
  const userData = JSON.parse(localStorage.getItem("user"));
  // console.log("user data", userData);

  const [page, setPage] = React.useState(0);
  const [rowsPerPage, setRowsPerPage] = React.useState(5);

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0); // reset to first page when rows per page changes
  };

  const fetchAllNotices = () => {
    axios
      .get(`${baseApi}/notice/all`, {
        params: {
          audience: "student",
        },
      })
      .then((resp) => {
        console.log(resp.data.data);
        // Suppose you have logged-in student's standard
        const studentStandardId = userData.standard;
        console.log(" student id", studentStandardId);

        // Filter on frontend
        const filteredNotices = resp.data.data.filter(
          (notice) =>
            notice.standard?._id === studentStandardId ||
            notice.standard === null
        );

        setNotices(filteredNotices);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  useEffect(() => {
    fetchAllNotices();
  }, []);
  return (
    <>
      <Typography variant="h5" sx={{ mt: 2, mb: 2, textAlign: "center" }}>
        Notice Details
      </Typography>

      <TableContainer component={Paper} sx={{ mt: 2 }}>
        <Table sx={{ minWidth: 650 }} aria-label="simple table">
          <TableHead>
            <TableRow>
              <TableCell>No</TableCell>
              <TableCell align="right">Date</TableCell>
              <TableCell align="right">Title</TableCell>
              <TableCell align="right">Message</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {notices.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} align="center">
                  No Notice Found
                </TableCell>
              </TableRow>
            ) : (
              notices
                .slice(page * rowsPerPage, (page + 1) * rowsPerPage)
                .map((notice) => (
                  <TableRow
                    key={notice._id}
                    sx={{
                      "&:last-child td, &:last-child th": { border: 0 },
                    }}
                  >
                    <TableCell component="th" scope="row">
                      {notices.indexOf(notice) + 1}
                    </TableCell>
                    <TableCell align="right">
                      {notice.createAt.split("T")[0]}
                    </TableCell>
                    <TableCell align="right">{notice.title}</TableCell>
                    <TableCell align="right">{notice.message}</TableCell>
                  </TableRow>
                ))
            )}
          </TableBody>
        </Table>
        {/* ✅ Pagination Controller */}
        <TablePagination
          rowsPerPageOptions={[2, 5, 10, 25]}
          component="div"
          count={notices.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </TableContainer>
    </>
  );
}
