import React, { useEffect, useState } from "react";
import axios from "axios";
import { Box, Typography, Paper, Link, CircularProgress } from "@mui/material";
import { baseApi } from "../../../environment";
import MessageSnackbar from "../../../basc utility components/snackbar/MessageSnackbar";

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

      {complaints.length === 0 && (
        <Typography sx={{ textAlign: "center", mt: 2 }}>
          No complaints found.
        </Typography>
      )}

      {complaints.map((c) => (
        <Paper key={c._id} sx={{ p: 2, m: 1 }}>
          <Typography>
            <b>Title:</b> {c.title}
          </Typography>
          <Typography>
            <b>Message:</b> {c.message}
          </Typography>
          <Typography>
            <b>Date:</b> {new Date(c.createdAt).toLocaleString()}
          </Typography>

          {/* Multiple attachments */}
          <Typography>
            <b>Attachments:</b>
          </Typography>
          {Array.isArray(c.complain_images) && c.complain_images.length > 0 && (
            <Typography
              sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}
            >
              {c.complain_images.map((img, i) => (
                <Link
                  key={i}
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    downloadFile(img);
                  }}
                >
                  {img}
                </Link>
              ))}
            </Typography>
          )}
        </Paper>
      ))}
    </>
  );
}
