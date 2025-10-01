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

  const fetchComplaints = async () => {
    try {
      const resp = await axios.get(`${baseApi}/studentcomplain/mine`, {
        withCredentials: true, // ensures token cookie is sent
      });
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

          {c.complain_image && (
            <Typography>
              <b>Attachment:</b>{" "}
              <Link
                href={`${baseApi}/uploads/complaints/${c.complain_image}`}
                target="_blank"
                download
              >
                {c.complain_image}
              </Link>
            </Typography>
          )}
        </Paper>
      ))}
    </>
  );
}
