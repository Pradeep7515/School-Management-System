import * as React from "react";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Paper from "@mui/material/Paper";
import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";
import axios from "axios";
import { baseApi } from "../../../environment";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import FormControl from "@mui/material/FormControl";
import Select from "@mui/material/Select";
import { useState, useEffect } from "react";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";

//date picker
import { DemoContainer } from "@mui/x-date-pickers/internals/demo";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { useFormik } from "formik";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import dayjs from "dayjs";
import MessageSnackbar from "../../../basc utility components/snackbar/MessageSnackbar";
import { assignmentSchema } from "../../../yupSchema/assignmentSchema";
import { Link } from "react-router-dom";
import { AuthContext } from "../../../context/AuthContext";
import { TablePagination } from "@mui/material";
import { useTheme } from "@mui/material/styles";

export default function TeacherAssignment() {
  const theme = useTheme();
  const { user } = React.useContext(AuthContext);
  const [assignments, setAssignments] = useState([]);
  const [selectedClass, setSelectedClass] = useState("");

  const [message, setMessage] = React.useState("");
  const [messageType, setMessageType] = React.useState("success");

  const handleMessageClose = () => {
    setMessage("");
  };
  const [page, setPage] = React.useState(0);
  const [rowsPerPage, setRowsPerPage] = React.useState(5);

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0); // reset to first page when rows per page changes
  };

  const [files, setFiles] = useState([]);
  const fileInputRef = React.useRef(null);

  const downloadFile = async (filename) => {
    try {
      const token = localStorage.getItem("token");
      const resp = await axios.get(
        `${baseApi}/assignment/download/${filename}`,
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

  const initialValues = {
    title: "",
    description: "",
    subject: "",
    date: "",
  };
  const Formik = useFormik({
    initialValues,
    validationSchema: assignmentSchema,
    onSubmit: async (values) => {
      try {
        const formData = new FormData();
        formData.append("title", values.title);
        formData.append("description", values.description);
        formData.append("subject", values.subject);
        formData.append("date", values.date);
        formData.append("class", selectedClass);
        if (files && files.length > 0) {
          for (let i = 0; i < files.length; i++) {
            formData.append("file", files[i]);
          }
        }

        let URL = `${baseApi}/assignment/create`;
        if (editId) {
          URL = `${baseApi}/assignment/update/${editId}`;
        }
        const response = await axios.post(URL, formData, {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        });
        if (editId) {
          setMessage("Assignment updated successfully");
        } else {
          setMessage("Assignment created successfully");
        }
        setMessageType("success");
        Formik.resetForm();
        // setSelectedClass("");
      } catch (error) {
        console.log("Error creating assignment", error);
        if (editId) {
          setMessage("Error updating assignment");
        } else {
          setMessage("Error creating assignment");
        }
        setMessageType("error");
      }
    },
  });

  const [classes, setClasses] = useState([]);

  const fetchClasses = async () => {
    try {
      const response = await axios.get(`${baseApi}/class/all`);
      setClasses(response.data.data);
      setSelectedClass(response.data.data[0]._id);
    } catch (error) {
      console.log(error);
    }
  };

  const [subjects, setSubjects] = useState([]);

  const fetchSubjects = async () => {
    try {
      const response = await axios.get(`${baseApi}/subject/all`);
      setSubjects(response.data.data);
    } catch (error) {
      console.log(error);
    }
  };

  const fetchAssignments = async () => {
    try {
      if (selectedClass) {
        const response = await axios.get(
          `${baseApi}/assignment/class/${selectedClass}`
        );
        setAssignments(response.data.data);
      }
    } catch (error) {
      console.log("ERROR-> Seveing Fetch Assignments", error);
    }
  };

  const converDate = (dateData) => {
    const date = new Date(dateData);
    return (
      date.getDate() + "-" + (+date.getMonth() + 1) + "-" + date.getFullYear()
    );
  };
  const [editId, setEditId] = useState(null);
  const handleEdit = (id) => {
    setEditId(id);

    const selectedAssignment = assignments.filter((x) => x._id === id);
    Formik.setFieldValue("date", selectedAssignment[0].dueDate);
    Formik.setFieldValue("subject", selectedAssignment[0].subject._id);
    Formik.setFieldValue("title", selectedAssignment[0].title);
    Formik.setFieldValue("description", selectedAssignment[0].description);
  };

  const handleDelete = async (id) => {
    if (confirm("Are you sure you want to delete this assignment?")) {
      const response = await axios.delete(`${baseApi}/assignment/delete/${id}`);
      setMessage("Assignment deleted successfully");
      setMessageType("success");
    }
  };

  const handleEditCancel = () => {
    setEditId(null);
    Formik.resetForm();
  };

  useEffect(() => {
    fetchClasses();
  }, []);

  useEffect(() => {
    fetchSubjects();
    fetchAssignments();
  }, [message, selectedClass]);
  return (
    <>
      {message && (
        <MessageSnackbar
          message={message}
          messageType={messageType}
          handleClose={handleMessageClose}
        />
      )}

      <Paper sx={{ paddingBottom: "20px" }}>
        <Box
          component="form"
          noValidate
          autoComplete="off"
          onSubmit={Formik.handleSubmit}
          sx={{ width: "50vw", margin: "auto" }}
        >
          {editId ? (
            <Typography variant="h4" sx={{ textAlign: "center" }}>
              Edit Assignment
            </Typography>
          ) : (
            <Typography variant="h4" sx={{ textAlign: "center" }}>
              Add New Assignment
            </Typography>
          )}
          <LocalizationProvider
            dateAdapter={AdapterDayjs}
            fullWidth
            sx={{ mt: "15px", width: "50vw" }}
          >
            <DemoContainer
              components={["DatePicker"]}
              fullWidth
              sx={{ mt: "15px", width: "50vw" }}
            >
              <DatePicker
                fullWidth
                label="Select Date"
                onBlur={Formik.handleBlur}
                name="date"
                value={Formik.values.date ? dayjs(Formik.values.date) : null}
                onChange={(newValue) => Formik.setFieldValue("date", newValue)}
                sx={{ mt: "15px", width: "50vw" }}
              />
            </DemoContainer>
          </LocalizationProvider>
          {Formik.errors.date && Formik.touched.date ? (
            <p style={{ color: "red", textTransform: "capitalize" }}>
              {Formik.errors.date}
            </p>
          ) : null}
          <FormControl fullWidth sx={{ mt: "15px" }}>
            <InputLabel id="demo-simple-select-label">Student Class</InputLabel>
            <Select
              label="Student Class"
              onChange={(e) => {
                setSelectedClass(e.target.value);
              }}
              value={selectedClass}
            >
              <MenuItem value="">Select class</MenuItem>
              {classes &&
                classes.map((x) => {
                  return (
                    <MenuItem key={x.id} value={x._id}>
                      {x.class_standard?.standard} ({x.class_section})
                    </MenuItem>
                  );
                })}
            </Select>
          </FormControl>
          <FormControl fullWidth sx={{ mt: "15px" }}>
            <InputLabel id="demo-simple-select-label">Subject</InputLabel>
            <Select
              name="subject"
              onChange={Formik.handleChange}
              onBlur={Formik.handleBlur}
              label="Subject"
              fullWidth
              value={Formik.values.subject || ""}
            >
              <MenuItem value="">Select subject</MenuItem>

              {subjects
                .filter((s) => user.subjects.includes(s._id)) // ✅ Only subjects assigned to this teacher
                .map((s) => (
                  <MenuItem key={s._id} value={s._id}>
                    {s.subject_name}
                  </MenuItem>
                ))}
            </Select>
          </FormControl>

          {Formik.errors.subject && Formik.touched.subject ? (
            <p style={{ color: "red", textTransform: "capitalize" }}>
              {Formik.errors.subject}
            </p>
          ) : null}

          <TextField
            name="title"
            onChange={Formik.handleChange}
            onBlur={Formik.handleBlur}
            label="Title"
            fullWidth
            value={Formik.values.title || ""}
            sx={{ mt: "15px" }}
          />

          {Formik.errors.title && Formik.touched.title ? (
            <p style={{ color: "red", textTransform: "capitalize" }}>
              {Formik.errors.title}
            </p>
          ) : null}

          <TextField
            name="description"
            onChange={Formik.handleChange}
            onBlur={Formik.handleBlur}
            label="Description"
            fullWidth
            value={Formik.values.description || ""}
            sx={{ mt: "15px" }}
          />

          {Formik.errors.description && Formik.touched.description ? (
            <p style={{ color: "red", textTransform: "capitalize" }}>
              {Formik.errors.description}
            </p>
          ) : null}

          {/* File Input */}
          <input
            type="file"
            ref={fileInputRef}
            hidden
            multiple
            onChange={(e) => setFiles(e.target.files)}
          />

          <TextField
            fullWidth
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
            sx={{ mt: "15px" }}
          />

          <Button
            sx={{ mt: "20px" }}
            type="submit"
            variant="contained"
            fullWidth
          >
            Submit
          </Button>
          {editId && (
            <Button
              sx={{ mt: "10px" }}
              type="button"
              onClick={handleEditCancel}
              variant="outlined"
              fullWidth
            >
              Cancel
            </Button>
          )}
        </Box>
      </Paper>
      <TableContainer component={Paper} sx={{ mt: "20px" }}>
        <Table sx={{ minWidth: 650 }} aria-label="simple table">
          <TableHead>
            <TableRow>
              <TableCell align="lift">No</TableCell>
              <TableCell>Title</TableCell>
              <TableCell>Description</TableCell>
              <TableCell>Subject</TableCell>
              <TableCell>Due Date</TableCell>
              <TableCell align="center">Action</TableCell>
              <TableCell align="right">View</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {assignments
              .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
              .map((assignment) => (
                <TableRow
                  key={assignment._id}
                  sx={{ "&:last-child td, &:last-child th": { border: 0 } }}
                >
                  <TableCell align="left" component="th" scope="row">
                    {assignments.indexOf(assignment) + 1}
                  </TableCell>
                  <TableCell component="th" scope="row">
                    {assignment.title}
                  </TableCell>
                  <TableCell>{assignment.description}</TableCell>
                  <TableCell>
                    {assignment.subject?.subject_name} (
                    {assignment.subject?.subject_codename})
                  </TableCell>
                  <TableCell>{converDate(assignment.dueDate)}</TableCell>
                  <TableCell>
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "flex-end",
                        gap: 1, // space between items
                      }}
                    >
                      <EditIcon
                        onClick={() => handleEdit(assignment._id)}
                        sx={{ color: "#55d8c1" }}
                      />
                      <Box
                        sx={{
                          width: "1px",
                          height: "27px",
                          backgroundColor:
                            theme.palette.mode === "dark" ? "#fff" : "#000",
                        }}
                      />

                      <DeleteIcon
                        onClick={() => handleDelete(assignment._id)}
                        sx={{ color: "tomato" }}
                      />
                    </Box>
                  </TableCell>

                  <TableCell align="right">
                    <Button
                      component={Link}
                      to={`/teacher/assignments/${assignment.class?._id}/${assignment._id}`}
                      variant="contained"
                      color="primary"
                      size="small"
                    >
                      View
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>
        {/* ✅ Pagination Controller */}
        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={assignments.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </TableContainer>
    </>
  );
}
