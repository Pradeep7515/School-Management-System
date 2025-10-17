import React, { useEffect, useState } from "react";
import axios from "axios";
import { baseApi } from "../../../environment";
import Paper from "@mui/material/Paper";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import Alert from "@mui/material/Alert";
import CircularProgress from "@mui/material/CircularProgress";
import { TablePagination } from "@mui/material";

export default function Result() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [page, setPage] = React.useState(0);
  const [rowsPerPage, setRowsPerPage] = React.useState(5);

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0); // reset to first page when rows per page changes
  };

  const fetchResults = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await axios.get(`${baseApi}/examination/fetch-student`);
      const data = res.data?.examinations || [];
      setRows(data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load exam results. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResults();
  }, []);

  return (
    <Box>
      <Typography variant="h6" sx={{ mb: 2 }}>
        Exam Results
      </Typography>

      {loading && (
        <Box sx={{ display: "flex", justifyContent: "center", my: 4 }}>
          <CircularProgress />
        </Box>
      )}

      {!loading && error && <Alert severity="error">{error}</Alert>}

      {!loading && !error && rows.length === 0 && (
        <Alert severity="info">No exam records found.</Alert>
      )}

      {!loading && !error && rows.length > 0 && (
        <TableContainer component={Paper}>
          <Table sx={{ minWidth: 650 }} aria-label="exam results table">
            <TableHead>
              <TableRow>
                <TableCell>
                  <b>Subject</b>
                </TableCell>
                <TableCell>
                  <b>Code</b>
                </TableCell>
                <TableCell>
                  <b>Exam Type</b>
                </TableCell>
                <TableCell>
                  <b>Total Mark</b>
                </TableCell>
                <TableCell>
                  <b>Pass Mark</b>
                </TableCell>
                <TableCell>
                  <b>Mark</b>
                </TableCell>
                <TableCell align="right">
                  <b>Status</b>
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows
                .slice(page * rowsPerPage, (page + 1) * rowsPerPage)
                .map((r) => (
                  <TableRow key={r.id}>
                    <TableCell>{r.subjectName || "-"}</TableCell>
                    <TableCell>{r.subjectCode || "-"}</TableCell>
                    <TableCell>{r.examType || "-"}</TableCell>
                    <TableCell>{r.totalMark || "-"}</TableCell>
                    <TableCell>{r.passMark || "-"}</TableCell>
                    <TableCell>{r.mark || "-"}</TableCell>
                    <TableCell align="right">
                      {r.mark >= r.passMark ? (
                        <span style={{ color: "green" }}>Pass</span>
                      ) : (
                        <span style={{ color: "red" }}>Fail</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>
          {/* ✅ Pagination Controller */}
          <TablePagination
            rowsPerPageOptions={[2, 5, 10, 25]}
            component="div"
            count={rows.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
          />
        </TableContainer>
      )}
    </Box>
  );
}
