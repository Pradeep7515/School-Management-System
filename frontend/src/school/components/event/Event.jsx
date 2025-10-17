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
  Paper,
  TablePagination,
} from "@mui/material";
import axios from "axios";
import { baseApi } from "../../../environment.js";
import { eventSchema } from "../../../yupSchema/eventSchema.js";
import { useFormik } from "formik";
import MessageSnackbar from "../../../basc utility components/snackbar/MessageSnackbar";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";

export default function Event() {
  const [events, setEvents] = React.useState([]);
  const [edit, setEdit] = React.useState(false);
  const [editId, setEditId] = React.useState(null);
  const [message, setMessage] = React.useState("");
  const [messageType, setMessageType] = React.useState("success");

  const handleMessageClose = () => setMessage("");

  const [page, setPage] = React.useState(0);
  const [rowsPerPage, setRowsPerPage] = React.useState(5);

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0); // reset to first page when rows per page changes
  };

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
      <Paper>
        <Box
          component="form"
          noValidate
          onSubmit={formik.handleSubmit}
          sx={{
            "& > :not(style)": { m: 1 },
            display: "flex",
            flexDirection: "column",
            width: "50vw",
            margin: "auto",
          }}
        >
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
      </Paper>
      {/* Event List */}

      <TableContainer component={Paper} sx={{ mt: 4 }}>
        <Table sx={{ minWidth: 650 }} aria-label="subjects table">
          <TableHead>
            <TableRow>
              <TableCell align="left">No</TableCell>
              <TableCell align="center">Title</TableCell>
              <TableCell align="center">Type</TableCell>
              <TableCell align="center">Date</TableCell>
              <TableCell align="center">Time</TableCell>
              <TableCell align="center">Location</TableCell>
              <TableCell align="center">Status</TableCell>
              <TableCell align="right">Action</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {events
              .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
              .map((x) => (
                <TableRow
                  key={x._id}
                  sx={{ "&:last-child td, &:last-child th": { border: 0 } }}
                >
                  <TableCell align="left" component="th" scope="row">
                    {events.indexOf(x) + 1}
                  </TableCell>
                  <TableCell align="center" component="th" scope="row">
                    {x.title}
                  </TableCell>
                  <TableCell align="center">{x.type}</TableCell>
                  <TableCell align="center">
                    {new Date(x.date).toLocaleDateString()}
                  </TableCell>
                  <TableCell align="center">{x.time}</TableCell>

                  <TableCell align="center">{x.location}</TableCell>
                  <TableCell align="center">
                    <FormControl
                      sx={{
                        mt: 1,
                        minWidth: 140,
                        "& .MuiOutlinedInput-root": {
                          borderRadius: "10px",
                          fontWeight: 500,
                          backgroundColor: "#6a6a6acf",
                          color: "white",
                          "& fieldset": {
                            borderColor: "transparent",
                          },
                          "&:hover fieldset": {
                            borderColor: "transparent",
                          },
                        },
                      }}
                      className="transition-all duration-300"
                    >
                      <Select
                        value={x.status}
                        onChange={(e) => {
                          axios
                            .patch(`${baseApi}/event/${x._id}`, {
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
                  </TableCell>

                  <TableCell align="right">
                    <Box>
                      <Button onClick={() => handleEdit(x._id)}>Edit</Button>
                      <Button
                        onClick={() => handleDelete(x._id)}
                        sx={{ color: "red" }}
                      >
                        Delete
                      </Button>
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>
        {/* ✅ Pagination Controller */}
        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={events.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </TableContainer>
    </Box>
  );
}
