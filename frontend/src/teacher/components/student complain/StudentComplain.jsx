import React, { useEffect, useState } from "react";
import axios from "axios";
import { useFormik } from "formik";
import * as yup from "yup";
import {
  Box,
  Button,
  TextField,
  Typography,
  Paper,
  Link,
  InputLabel,
  Select,
  MenuItem,
} from "@mui/material";
import { baseApi } from "../../../environment";
import MessageSnackbar from "../../../basc utility components/snackbar/MessageSnackbar";
import FormControl from "@mui/material/FormControl";

const complainSchema = yup.object({
  student: yup.string().required("Student is required"),
  title: yup.string().required("Title is required"),
  message: yup.string().required("Message is required"),
});

export default function StudentComplain() {
  const [students, setStudents] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");
  const [file, setFile] = useState(null);

  const fetchStudents = async () => {
    try {
      const response = await axios.get(`${baseApi}/student/all`);
      setStudents(response.data.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchComplaints = async () => {
    try {
      const resp = await axios.get(`${baseApi}/studentcomplain/all`);
      setComplaints(resp.data.data);
    } catch (err) {
      console.error(err);
      setMessage("Failed to fetch complaints");
      setMessageType("error");
    }
  };

  const formik = useFormik({
    initialValues: { student: "", title: "", message: "" },
    validationSchema: complainSchema,
    onSubmit: async (values, { resetForm }) => {
      const formData = new FormData();
      formData.append("student", values.student);
      formData.append("title", values.title);
      formData.append("message", values.message);
      if (file) formData.append("file", file);

      try {
        const resp = await axios.post(
          `${baseApi}/studentcomplain/create`,
          formData,
          { headers: { "Content-Type": "multipart/form-data" } }
        );
        setMessage(resp.data.message);
        setMessageType("success");
        resetForm();
        setFile(null);
        fetchComplaints();
      } catch (err) {
        console.error(err);
        setMessage(err.response?.data?.message || "Error submitting complaint");
        setMessageType("error");
      }
    },
  });

  useEffect(() => {
    fetchComplaints();
    fetchStudents();
  }, []);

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
        Submit Complaint
      </Typography>

      <Box
        component="form"
        onSubmit={formik.handleSubmit}
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: 2,
          width: "50vw",
          margin: "auto",
        }}
      >
        <FormControl fullWidth sx={{ mb: 2 }}>
          <InputLabel>Student</InputLabel>
          <Select
            name="student"
            value={formik.values.student}
            onChange={formik.handleChange}
          >
            <MenuItem value="">Select student</MenuItem>
            {students.map((s) => (
              <MenuItem key={s._id} value={s._id}>
                {s.student_id} - {s.first_name} {s.last_name}
              </MenuItem>
            ))}
          </Select>
          {formik.touched.student && formik.errors.student && (
            <p style={{ color: "red" }}>{formik.errors.student}</p>
          )}
        </FormControl>

        <TextField
          label="Title"
          name="title"
          value={formik.values.title}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          error={formik.touched.title && Boolean(formik.errors.title)}
          helperText={formik.touched.title && formik.errors.title}
        />
        <TextField
          label="Message"
          name="message"
          multiline
          rows={4}
          value={formik.values.message}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          error={formik.touched.message && Boolean(formik.errors.message)}
          helperText={formik.touched.message && formik.errors.message}
        />
        <input
          type="file"
          onChange={(e) => setFile(e.currentTarget.files[0])}
        />
        <Button type="submit" variant="contained">
          Submit
        </Button>
      </Box>

      <Typography variant="h5" sx={{ mt: 4, mb: 2, textAlign: "center" }}>
        Your Complaints
      </Typography>
      {complaints.map((c) => (
        <Paper key={c._id} sx={{ p: 2, m: 1 }}>
          <Typography>
            <b>Title:</b> {c.title}
          </Typography>
          <Typography>
            <b>Message:</b> {c.message}
          </Typography>
          {c.complain_image && (
            <Typography>
              <b>Attachment:</b>{" "}
              <Link
                href={`images/uploaded/studentcomplain/${c.complain_image}`}
                target="_blank"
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
