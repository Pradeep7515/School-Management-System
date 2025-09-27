import * as React from "react";
import {
  Box,
  Grid,
  TextField,
  Button,
  Card,
  CardContent,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from "@mui/material";
import axios from "axios";
import { baseApi } from "../../../environment.js";
import { meetingSchema } from "../../../yupSchema/meetingSchema.js";
import { useFormik } from "formik";
import MessageSnackbar from "../../../basc utility components/snackbar/MessageSnackbar";

export default function Meeting() {
  const [meetings, setMeetings] = React.useState([]);
  const [edit, setEdit] = React.useState(false);
  const [editId, setEditId] = React.useState(null);
  const [message, setMessage] = React.useState("");
  const [messageType, setMessageType] = React.useState("success");

  const handleMessageClose = () => setMessage("");

  const initialValues = {
    title: "",
    meeting_type: "",
    date: "",
    start_time: "",
    end_time: "",
    meeting_mode: "",
    location: "",
    agenda: "",
    notes: "",
    status: "Scheduled",
  };

  const formik = useFormik({
    initialValues,
    validationSchema: meetingSchema,
    onSubmit: (values) => {
      // Combine date + time for backend
      const payload = {
        ...values,
      };

      const apiCall = edit
        ? axios.patch(`${baseApi}/meeting/${editId}`, payload)
        : axios.post(`${baseApi}/meeting`, payload);

      apiCall
        .then((resp) => {
          setMessage(resp.data.message);
          setMessageType("success");
          formik.resetForm();
          setEdit(false);
          setEditId(null);
        })
        .catch((err) => {
          setMessage(err.response?.data?.message || err.message);
          setMessageType("error");
        });
    },
  });

  // Fetch meetings from backend
  const fetchMeetings = () => {
    axios
      .get(`${baseApi}/meeting/all`)
      .then((resp) => setMeetings(resp.data.data))
      .catch((err) => console.error(err));
  };

  React.useEffect(() => {
    fetchMeetings();
  }, [message]);

  // // Helper functions to format dates/times for inputs
  // const formatDate = (date) => {
  //   if (!date) return "";
  //   const d = new Date(date);
  //   if (isNaN(d.getTime())) return "";
  //   return d.toISOString().split("T")[0]; // YYYY-MM-DD
  // };

  // const formatTime = (time) => {
  //   if (!time) return "";
  //   const d = new Date(time);
  //   if (isNaN(d.getTime())) return "";
  //   return d.toLocaleTimeString("en-GB", {
  //     hour: "2-digit",
  //     minute: "2-digit",
  //     hour12: false,
  //   });
  // };

  // Handle edit
  const handleEdit = (id) => {
    const meeting = meetings.find((m) => m._id === id);
    if (!meeting) return;

    setEdit(true);
    setEditId(id);

    formik.setValues({
      ...meeting,
      date: meeting.date ? meeting.date.split("T")[0] : "",
      start_time: meeting.start_time
        ? new Date(meeting.start_time).toLocaleTimeString("en-GB", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: false,
          })
        : "",
      end_time: meeting.end_time
        ? new Date(meeting.end_time).toLocaleTimeString("en-GB", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: false,
          })
        : "",
    });
  };
  const handleStatusChange = (id, newStatus) => {
    // console.log(id, newStatus);
    axios
      .patch(`${baseApi}/meeting/status/${id}`, { status: newStatus })
      .then((resp) => {
        setMessage(resp.data.message);
        setMessageType("success");
        fetchMeetings(); // refresh list
      })
      .catch((err) => {
        setMessage(err.response?.data?.message || err.message);
        setMessageType("error");
      });
  };

  // Handle delete
  const handleDelete = (id) => {
    if (!confirm("Are you sure you want to delete this meeting?")) return;

    axios
      .delete(`${baseApi}/meeting/${id}`)
      .then((resp) => {
        setMessage(resp.data.message);
        setMessageType("success");
        fetchMeetings();
      })
      .catch((err) => {
        setMessage(err.response?.data?.message || err.message);
        setMessageType("error");
      });
  };

  return (
    <Box sx={{ padding: "20px" }}>
      {message && (
        <MessageSnackbar
          message={message}
          type={messageType}
          handleClose={handleMessageClose}
        />
      )}

      {/* Meeting Form */}
      <Box component="form" onSubmit={formik.handleSubmit} sx={{ mb: 4 }}>
        <TextField
          label="Title"
          name="title"
          value={formik.values.title}
          onChange={formik.handleChange}
          sx={{ mb: 1 }}
          fullWidth
        />

        <FormControl fullWidth sx={{ mb: 1 }}>
          <InputLabel>Meeting Type</InputLabel>
          <Select
            name="meeting_type"
            value={formik.values.meeting_type}
            onChange={formik.handleChange}
          >
            <MenuItem value="">Select type</MenuItem>
            <MenuItem value="Parent-Teacher">Parent-Teacher</MenuItem>
            <MenuItem value="Parent">Parent</MenuItem>
            <MenuItem value="Teacher">Teacher</MenuItem>
          </Select>
        </FormControl>

        <TextField
          label="Date"
          name="date"
          type="date"
          value={formik.values.date || ""}
          onChange={formik.handleChange}
          sx={{ mb: 1 }}
          InputLabelProps={{ shrink: true }}
          fullWidth
        />

        <TextField
          label="Start Time"
          name="start_time"
          type="time"
          value={formik.values.start_time || ""}
          onChange={formik.handleChange}
          sx={{ mb: 1 }}
          InputLabelProps={{ shrink: true }}
          fullWidth
        />

        <TextField
          label="End Time"
          name="end_time"
          type="time"
          value={formik.values.end_time || ""}
          onChange={formik.handleChange}
          sx={{ mb: 1 }}
          InputLabelProps={{ shrink: true }}
          fullWidth
        />

        <FormControl fullWidth sx={{ mb: 1 }}>
          <InputLabel>Meeting Mode</InputLabel>
          <Select
            name="meeting_mode"
            value={formik.values.meeting_mode}
            onChange={formik.handleChange}
          >
            <MenuItem value="">Select Mode</MenuItem>
            <MenuItem value="Offline">Offline</MenuItem>
            <MenuItem value="Online">Online</MenuItem>
          </Select>
        </FormControl>

        {formik.values.meeting_mode === "Offline" && (
          <TextField
            label="Enter Room Number"
            name="location"
            value={formik.values.location}
            onChange={formik.handleChange}
            sx={{ mb: 1 }}
            fullWidth
          />
        )}

        {formik.values.meeting_mode === "Online" && (
          <TextField
            label="Enter Zoom Meeting Link"
            name="location"
            value={formik.values.location}
            onChange={formik.handleChange}
            sx={{ mb: 1 }}
            fullWidth
          />
        )}

        <TextField
          label="Agenda"
          name="agenda"
          value={formik.values.agenda}
          onChange={formik.handleChange}
          sx={{ mb: 1 }}
          fullWidth
        />

        <TextField
          label="Notes"
          name="notes"
          value={formik.values.notes}
          onChange={formik.handleChange}
          sx={{ mb: 1 }}
          fullWidth
        />

        <Button type="submit" variant="contained">
          {edit ? "Update" : "Create"}
        </Button>
      </Box>

      {/* Meetings List */}
      <Grid container spacing={2}>
        {meetings.map((meeting) => (
          <Grid size={{ xs: 12, sm: 6, md: 3 }} key={meeting._id}>
            <Card>
              <CardContent>
                <Typography>
                  <b>Title:</b> {meeting.title}
                </Typography>
                <Typography>
                  <b>Type:</b> {meeting.meeting_type}
                </Typography>
                <Typography>
                  <b>Date:</b> {new Date(meeting.date).toLocaleDateString()}
                </Typography>
                <Typography>
                  <b>Start:</b>{" "}
                  {new Date(meeting.start_time).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </Typography>
                <Typography>
                  <b>End:</b>{" "}
                  {new Date(meeting.end_time).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </Typography>
                <Typography>
                  <b>
                    {meeting.meeting_mode === "Offline"
                      ? "Room Number:"
                      : "Zoom Link:"}
                  </b>{" "}
                  {meeting.location}
                </Typography>

                <FormControl sx={{ mt: 1, minWidth: 120 }}>
                  <Select
                    value={meeting.status}
                    onChange={(e) =>
                      handleStatusChange(meeting._id, e.target.value)
                    }
                  >
                    <MenuItem value="Scheduled">Scheduled</MenuItem>
                    <MenuItem value="Completed">Completed</MenuItem>
                    <MenuItem value="Cancelled">Cancelled</MenuItem>
                  </Select>
                </FormControl>
              </CardContent>
              <Box
                sx={{ display: "flex", justifyContent: "space-between", p: 1 }}
              >
                <Button onClick={() => handleEdit(meeting._id)}>Edit</Button>
                <Button
                  onClick={() => handleDelete(meeting._id)}
                  sx={{ color: "red" }}
                >
                  Delete
                </Button>
              </Box>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}
