import React, { useEffect, useRef, useState } from "react";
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
  TablePagination,
} from "@mui/material";
import { baseApi } from "../../../environment";
import MessageSnackbar from "../../../basc utility components/snackbar/MessageSnackbar";
import FormControl from "@mui/material/FormControl";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";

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
  const [files, setFiles] = useState([]);
  const fileInputRef = useRef(null);

  const [page, setPage] = React.useState(0);
  const [rowsPerPage, setRowsPerPage] = React.useState(5);

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0); // reset to first page when rows per page changes
  };

  // Download helper for protected files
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

  // 🧠 Fetch all students
  const fetchStudents = async () => {
    try {
      const response = await axios.get(`${baseApi}/student/all`);
      setStudents(response.data.data);
    } catch (err) {
      console.error("Error fetching students:", err);
      setMessage("Failed to fetch students");
      setMessageType("error");
    }
  };

  // 🧠 Fetch complaints list
  const fetchComplaints = async () => {
    try {
      const resp = await axios.get(`${baseApi}/studentcomplain/all`);
      setComplaints(resp.data.data);
      console.log(resp.data.data);
    } catch (err) {
      console.error("Error fetching complaints:", err);
      setMessage("Failed to fetch complaints");
      setMessageType("error");
    }
  };

  // 🧾 Formik setup
  const formik = useFormik({
    initialValues: { student: "", title: "", message: "" },
    validationSchema: complainSchema,
    onSubmit: async (values, { resetForm }) => {
      const formData = new FormData();
      formData.append("student", values.student);
      formData.append("title", values.title);
      formData.append("message", values.message);

      if (files && files.length > 0) {
        for (let i = 0; i < files.length; i++) {
          formData.append("file", files[i]);
        }
      }

      try {
        const resp = await axios.post(
          `${baseApi}/studentcomplain/create`,
          formData,
          { headers: { "Content-Type": "multipart/form-data" } }
        );

        setMessage(resp.data.message);
        setMessageType("success");
        resetForm();
        setFiles([]);
        fetchComplaints();
      } catch (err) {
        console.error("Error submitting complaint:", err);
        setMessage(err.response?.data?.message || "Error submitting complaint");
        setMessageType("error");
      }
    },
  });

  useEffect(() => {
    fetchStudents();
    fetchComplaints();
  }, []);

  return (
    <>
      {/* Snackbar for messages */}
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

      {/* Complaint Form */}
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
        {/* Student Dropdown */}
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

        {/* Title */}
        <TextField
          label="Title"
          name="title"
          value={formik.values.title}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          error={formik.touched.title && Boolean(formik.errors.title)}
          helperText={formik.touched.title && formik.errors.title}
        />

        {/* Message */}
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

        {/* File Input */}
        <input
          type="file"
          ref={fileInputRef}
          hidden
          multiple
          onChange={(e) => setFiles(e.target.files)}
        />

        <TextField
          label="Select file(s)"
          variant="outlined"
          value={
            files && files.length > 0
              ? Array.from(files)
                  .map((f) => f.name)
                  .join(", ")
              : ""
          }
          onClick={() => fileInputRef.current.click()}
          InputProps={{
            readOnly: true,
          }}
          focused={files && files.length > 0}
        />

        <Button type="submit" variant="contained">
          Submit
        </Button>
      </Box>

      {/* Complaints List */}
      <Typography variant="h5" sx={{ mt: 4, mb: 2, textAlign: "center" }}>
        Your Complaints
      </Typography>

      {complaints.length === 0 && (
        <Typography sx={{ textAlign: "center", mt: 2 }}>
          No complaints found.
        </Typography>
      )}

      <TableContainer component={Paper} sx={{ mt: 4 }}>
        <Table sx={{ minWidth: 650 }} aria-label="subjects table">
          <TableHead>
            <TableRow>
              <TableCell align="left">No</TableCell>
              <TableCell align="center">Title</TableCell>
              <TableCell align="center">Message</TableCell>
              <TableCell align="center">Date</TableCell>
              <TableCell align="right">Attachments</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {complaints
              .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
              .map((x) => (
                <TableRow
                  key={x._id}
                  sx={{ "&:last-child td, &:last-child th": { border: 0 } }}
                >
                  <TableCell align="left" component="th" scope="row">
                    {complaints.indexOf(x) + 1}
                  </TableCell>
                  <TableCell align="center" component="th" scope="row">
                    {x.title}
                  </TableCell>
                  <TableCell align="center">{x.message}</TableCell>
                  <TableCell align="center">
                    {x.createdAt.slice(0, 10)}
                  </TableCell>

                  <TableCell align="right">
                    {x.complain_images.map((img, i) => (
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
                  </TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>
        {/* ✅ Pagination Controller */}
        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={complaints.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </TableContainer>
    </>
  );
}
