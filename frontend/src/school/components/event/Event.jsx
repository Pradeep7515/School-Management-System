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
import { eventSchema } from "../../../yupSchema/eventSchema.js";
import { useFormik } from "formik";
import MessageSnackbar from "../../../basc utility components/snackbar/MessageSnackbar";

export default function Event() {
  const [events, setEvents] = React.useState([]);
  const [edit, setEdit] = React.useState(false);
  const [editId, setEditId] = React.useState(null);
  const [message, setMessage] = React.useState("");
  const [messageType, setMessageType] = React.useState("success");

  const handleMessageClose = () => setMessage("");

  const cancelEdit = () => {
    setEdit(false);
    setEditId(null);
    formik.resetForm();
  };

  const initialValues = {
    title: "",
    type: "",
    date: "",
    time: "",
    location: "",
    description: "",
    status: "Scheduled",
  };

  const formik = useFormik({
    initialValues,
    validationSchema: eventSchema,
    onSubmit: (values) => {
      const apiCall = edit
        ? axios.patch(`${baseApi}/event/${editId}`, values)
        : axios.post(`${baseApi}/event`, values);

      apiCall
        .then((resp) => {
          setMessage(resp.data.message);
          setMessageType("success");
          formik.resetForm();
          setEdit(false);
          setEditId(null);
          fetchEvents();
        })
        .catch((err) => {
          setMessage(err.response?.data?.message || err.message);
          setMessageType("error");
        });
    },
  });

  const fetchEvents = () => {
    axios
      .get(`${baseApi}/event/all`)
      .then((resp) => setEvents(resp.data.data))
      .catch((err) => console.error(err));
  };

  React.useEffect(() => {
    fetchEvents();
  }, []);

  const handleEdit = (id) => {
    const event = events.find((e) => e._id === id);
    if (!event) return;
    setEdit(true);
    setEditId(id);
    formik.setValues({
      ...event,
      date: event.date ? event.date.split("T")[0] : "",
    });
  };

  const handleDelete = (id) => {
    if (!confirm("Are you sure you want to delete this event?")) return;
    axios
      .delete(`${baseApi}/event/${id}`)
      .then((resp) => {
        setMessage(resp.data.message);
        setMessageType("success");
        fetchEvents();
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

      {/* Event Form */}
      <Typography
        variant="h5"
        sx={{
          textAlign: "center",
          mb: 2,
          fontWeight: "bold",
          fontSize: "2rem",
        }}
      >
        Event Form
      </Typography>
      <Box component="form" onSubmit={formik.handleSubmit} sx={{ mb: 4 }}>
        <TextField
          label="Title"
          name="title"
          value={formik.values.title}
          onChange={formik.handleChange}
          fullWidth
          sx={{ mb: 1 }}
        />

        <FormControl fullWidth sx={{ mb: 1 }}>
          <InputLabel>Event Type</InputLabel>
          <Select
            name="type"
            value={formik.values.type}
            onChange={formik.handleChange}
          >
            <MenuItem value="">Select type</MenuItem>
            <MenuItem value="Sports">Sports</MenuItem>
            <MenuItem value="Cultural">Cultural</MenuItem>
            <MenuItem value="Meeting">Meeting</MenuItem>
            <MenuItem value="Other">Other</MenuItem>
          </Select>
        </FormControl>

        <TextField
          label="Date"
          type="date"
          name="date"
          value={formik.values.date}
          onChange={formik.handleChange}
          fullWidth
          sx={{ mb: 1 }}
          InputLabelProps={{ shrink: true }}
        />

        <TextField
          label="Time"
          type="time"
          name="time"
          value={formik.values.time}
          onChange={formik.handleChange}
          fullWidth
          sx={{ mb: 1 }}
          InputLabelProps={{ shrink: true }}
        />

        <TextField
          label="Location"
          name="location"
          value={formik.values.location}
          onChange={formik.handleChange}
          fullWidth
          sx={{ mb: 1 }}
        />

        <TextField
          label="Description"
          name="description"
          value={formik.values.description}
          onChange={formik.handleChange}
          fullWidth
          multiline
          rows={3}
          sx={{ mb: 1 }}
        />

        <Button type="submit" variant="contained">
          {edit ? "Update Event" : "Create Event"}
        </Button>
        {edit && (
          <Button
            onClick={cancelEdit}
            sx={{ ml: 1 }}
            variant="outlined"
            type="button"
          >
            Cancel
          </Button>
        )}
      </Box>

      {/* Event List */}
      <Grid container spacing={2}>
        {events.map((event) => (
          <Grid item xs={12} sm={6} md={4} key={event._id}>
            <Card>
              <CardContent>
                <Typography>
                  <b>Title:</b> {event.title}
                </Typography>
                <Typography>
                  <b>Type:</b> {event.type}
                </Typography>
                <Typography>
                  <b>Date:</b> {new Date(event.date).toLocaleDateString()}
                </Typography>
                <Typography>
                  <b>Time:</b> {event.time}
                </Typography>
                <Typography>
                  <b>Location:</b> {event.location}
                </Typography>
                <Typography>
                  <b>Description:</b> {event.description}
                </Typography>

                {/* Status Dropdown */}
                <FormControl fullWidth sx={{ mt: 1 }}>
                  <InputLabel>Status</InputLabel>
                  <Select
                    value={event.status}
                    onChange={(e) => {
                      axios
                        .patch(`${baseApi}/event/${event._id}`, {
                          status: e.target.value,
                        })
                        .then((resp) => {
                          setMessage(resp.data.message);
                          setMessageType("success");
                          fetchEvents();
                        })
                        .catch((err) => {
                          setMessage(
                            err.response?.data?.message || err.message
                          );
                          setMessageType("error");
                        });
                    }}
                  >
                    <MenuItem value="Scheduled">Scheduled</MenuItem>
                    <MenuItem value="Completed">Completed</MenuItem>
                    <MenuItem value="Cancelled">Cancelled</MenuItem>
                  </Select>
                </FormControl>
              </CardContent>

              {/* Buttons */}
              <Box
                sx={{ display: "flex", justifyContent: "space-between", p: 1 }}
              >
                <Button onClick={() => handleEdit(event._id)}>Edit</Button>
                <Button
                  onClick={() => handleDelete(event._id)}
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
