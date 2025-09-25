import React from "react";
import {
  Box,
  Button,
  TextField,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from "@mui/material";
import { useFormik } from "formik";
import * as Yup from "yup";
import axios from "axios";

// Replace with your backend API base
const baseApi = "http://localhost:5000/api";

export default function TeacherMeetingForm() {
  const validationSchema = Yup.object({
    title: Yup.string().required("Title is required"),
    meeting_type: Yup.string().required("Meeting type is required"),
    date: Yup.string().required("Date is required"),
    duration: Yup.number()
      .required("Duration is required")
      .positive("Must be positive"),
    location: Yup.string().required("Location/Mode is required"),
    agenda: Yup.string().required("Agenda is required"),
  });

  const formik = useFormik({
    initialValues: {
      title: "",
      meeting_type: "",
      date: "",
      duration: "",
      location: "",
      agenda: "",
      notes: "",
      status: "Scheduled",
    },
    validationSchema,
    onSubmit: async (values, { resetForm }) => {
      try {
        const resp = await axios.post(`${baseApi}/meetings`, values);
        alert(resp.data.message || "Meeting scheduled successfully!");
        resetForm();
      } catch (err) {
        alert(err.response?.data?.message || "Error scheduling meeting");
      }
    },
  });

  return (
    <Box
      sx={{
        width: "50vw",
        margin: "auto",
        mt: 5,
        p: 3,
        background: "#fff",
        borderRadius: 2,
        boxShadow: 2,
      }}
    >
      <Typography variant="h4" sx={{ textAlign: "center", mb: 3 }}>
        Schedule Teacher Meeting
      </Typography>

      <form onSubmit={formik.handleSubmit}>
        <TextField
          fullWidth
          label="Title"
          name="title"
          value={formik.values.title}
          onChange={formik.handleChange}
          error={formik.touched.title && Boolean(formik.errors.title)}
          helperText={formik.touched.title && formik.errors.title}
          sx={{ mb: 2 }}
        />

        <FormControl fullWidth sx={{ mb: 2 }}>
          <InputLabel>Meeting Type</InputLabel>
          <Select
            name="meeting_type"
            value={formik.values.meeting_type}
            onChange={formik.handleChange}
            error={
              formik.touched.meeting_type && Boolean(formik.errors.meeting_type)
            }
          >
            <MenuItem value="Parent-Teacher">Parent</MenuItem>
            <MenuItem value="Teacher-Guardian">Teacher</MenuItem>
            <MenuItem value="Staff">Parent-Teacher</MenuItem>
            {/* <MenuItem value="One-on-One">One-on-One</MenuItem> */}
          </Select>
        </FormControl>

        <TextField
          fullWidth
          type="datetime-local"
          label="Date & Time"
          name="date"
          InputLabelProps={{ shrink: true }}
          value={formik.values.date}
          onChange={formik.handleChange}
          error={formik.touched.date && Boolean(formik.errors.date)}
          helperText={formik.touched.date && formik.errors.date}
          sx={{ mb: 2 }}
        />

        <TextField
          fullWidth
          label="Duration (minutes)"
          name="duration"
          type="number"
          value={formik.values.duration}
          onChange={formik.handleChange}
          error={formik.touched.duration && Boolean(formik.errors.duration)}
          helperText={formik.touched.duration && formik.errors.duration}
          sx={{ mb: 2 }}
        />

        <TextField
          fullWidth
          label="Location / Mode (e.g. Room 204 or Zoom link)"
          name="location"
          value={formik.values.location}
          onChange={formik.handleChange}
          error={formik.touched.location && Boolean(formik.errors.location)}
          helperText={formik.touched.location && formik.errors.location}
          sx={{ mb: 2 }}
        />

        <TextField
          fullWidth
          label="Agenda"
          name="agenda"
          multiline
          rows={3}
          value={formik.values.agenda}
          onChange={formik.handleChange}
          error={formik.touched.agenda && Boolean(formik.errors.agenda)}
          helperText={formik.touched.agenda && formik.errors.agenda}
          sx={{ mb: 2 }}
        />

        <TextField
          fullWidth
          label="Notes (optional)"
          name="notes"
          multiline
          rows={3}
          value={formik.values.notes}
          onChange={formik.handleChange}
          sx={{ mb: 2 }}
        />

        <Button type="submit" variant="contained" fullWidth>
          Schedule Meeting
        </Button>
      </form>
    </Box>
  );
}
