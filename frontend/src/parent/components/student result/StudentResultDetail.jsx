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

export default function StudentResultDetail() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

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
              {rows.map((r) => (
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
        </TableContainer>
      )}
    </Box>
  );
}
