import React, { useEffect, useState } from "react";
import axios from "axios";
import { Box, Typography, Paper, Link, CircularProgress } from "@mui/material";
import { baseApi } from "../../../environment";
import MessageSnackbar from "../../../basc utility components/snackbar/MessageSnackbar";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";

export default function ShowStudentComplaint() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");

  const downloadFile = async (filename) => {
    try {
      const token = localStorage.getItem("token");
      const resp = await axios.get(
        `${baseApi}/studentcomplain/download/${filename}`,
        {
          responseType: "blob",
          withCredentials: true,
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        }
      );
      const url = window.URL.createObjectURL(new Blob([resp.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Download failed", err);
      setMessage("Download failed: Unauthorized or server error");
      setMessageType("error");
    }
  };

  const fetchComplaints = async () => {
    try {
      const resp = await axios.get(`${baseApi}/studentcomplain/mine`);
      setComplaints(resp.data.data);
    } catch (err) {
      console.error(err);
      setMessage("Failed to fetch your complaints");
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <>
      {message && (
        <MessageSnackbar
          message={message}
          messageType={messageType}
          handleClose={() => setMessage("")}
        />
      )}

      <Typography variant="h4" sx={{ textAlign: "center", mb: 2 }}>
        My Complaints
      </Typography>

      <TableContainer component={Paper}>
        <Table sx={{ minWidth: 650 }} aria-label="exam results table">
          <TableHead>
            <TableRow>
              <TableCell>
                <b>No</b>
              </TableCell>
              <TableCell>
                <b>Title</b>
              </TableCell>
              <TableCell>
                <b>Message</b>
              </TableCell>
              <TableCell>
                <b>Date</b>
              </TableCell>
              <TableCell align="right">
                <b>Files</b>
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {complaints.map((r) => (
              <TableRow key={r._id}>
                <TableCell>{complaints.indexOf(r) + 1}</TableCell>
                <TableCell>{r.title || "-"}</TableCell>
                <TableCell>{r.message || "-"}</TableCell>
                <TableCell>
                  {new Date(r.createdAt).toLocaleString() || "-"}
                </TableCell>
                <TableCell align="right">
                  {Array.isArray(r.complain_images) &&
                  r.complain_images.length > 0 ? (
                    r.complain_images.map((img, i) => (
                      <React.Fragment key={i}>
                        <Link
                          href="#"
                          onClick={(e) => {
                            e.preventDefault();
                            downloadFile(img);
                          }}
                        >
                          {img}
                        </Link>
                        <br />
                      </React.Fragment>
                    ))
                  ) : (
                    <span>No files</span>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </>
  );
}
