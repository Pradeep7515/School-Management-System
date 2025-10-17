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
import { meetingSchema } from "../../../yupSchema/meetingSchema.js";
import { useFormik } from "formik";
import MessageSnackbar from "../../../basc utility components/snackbar/MessageSnackbar";
import dayjs from "dayjs";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DemoContainer } from "@mui/x-date-pickers/internals/demo";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";
import { AuthContext } from "../../../context/AuthContext";
import { useContext } from "react";

export default function Meeting() {
  const { user } = useContext(AuthContext);

  const [meetings, setMeetings] = React.useState([]);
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
        // ensure `date` is a plain string in YYYY-MM-DD format, not a Dayjs object
        date: values.date
          ? typeof values.date === "string"
            ? values.date
            : dayjs(values.date).format("YYYY-MM-DD")
          : "",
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

        <LocalizationProvider dateAdapter={AdapterDayjs}>
          <DemoContainer
            components={["DatePicker"]}
            sx={{ mb: 2, width: "100%" }}
          >
            <DatePicker
              label="Select Date"
              onBlur={formik.handleBlur}
              name="date"
              value={formik.values.date ? dayjs(formik.values.date) : null}
              onChange={(newValue) =>
                formik.setFieldValue(
                  "date",
                  newValue ? newValue.format("YYYY-MM-DD") : ""
                )
              }
              sx={{ width: "100%" }}
            />
          </DemoContainer>
        </LocalizationProvider>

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

      <TableContainer component={Paper} sx={{ mt: 4 }}>
        <Table sx={{ minWidth: 650 }} aria-label="subjects table">
          <TableHead>
            <TableRow>
              <TableCell align="left">No</TableCell>
              <TableCell align="center">Title</TableCell>
              <TableCell align="center">Type</TableCell>
              <TableCell align="center">Date</TableCell>
              <TableCell align="center">Start Time</TableCell>
              <TableCell align="center">End Time</TableCell>
              <TableCell align="center">Location</TableCell>
              <TableCell align="center">Status</TableCell>
              <TableCell align="right">Action</TableCell>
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
                  <TableCell align="center">{x.meeting_type}</TableCell>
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
                      ? "Room Number:"
                      : "Zoom Link:"}
                    {x.location}
                  </TableCell>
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
                        onChange={(e) =>
                          handleStatusChange(x._id, e.target.value)
                        }
                        displayEmpty
                        className="rounded-xl font-medium"
                      >
                        <MenuItem value="Scheduled"> Scheduled</MenuItem>
                        <MenuItem value="Completed"> Completed</MenuItem>
                        <MenuItem value="Cancelled"> Cancelled</MenuItem>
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
          rowsPerPageOptions={[2, 5, 10, 25]}
          component="div"
          count={meetings.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </TableContainer>
    </Box>
  );
}
