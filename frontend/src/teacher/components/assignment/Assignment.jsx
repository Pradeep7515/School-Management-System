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

export default function TeacherAssignment() {
  const [assignments, setAssignments] = useState([]);
  const [selectedClass, setSelectedClass] = useState("");

  const [message, setMessage] = React.useState("");
  const [messageType, setMessageType] = React.useState("success");
  const handleMessageClose = () => {
    setMessage("");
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
        let URL = `${baseApi}/assignment/create`;
        if (editId) {
          URL = `${baseApi}/assignment/update/${editId}`;
        }
        console.log("Assignment Data", values);
        const response = await axios.post(URL, {
          date: values.date,
          subjectId: values.subject,
          title: values.title,
          description: values.description,
          classId: selectedClass,
        });
        console.log("Assignment created successfully", response.data);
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
        console.log("Assignments Data", response.data.data);
        console.log(selectedClass);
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
    console.log(selectedAssignment);
  };

  const handleDelete = async (id) => {
    if (confirm("Are you sure you want to delete this assignment?")) {
      const response = await axios.delete(`${baseApi}/assignment/delete/${id}`);
      console.log(response.data);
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
          sx={{ width: "24vw", minWidth: "310px", margin: "auto" }}
        >
          {editId ? (
            <Typography variant="h4">Edit Assignment</Typography>
          ) : (
            <Typography variant="h4">Add New Assignment</Typography>
          )}
          <LocalizationProvider
            dateAdapter={AdapterDayjs}
            fullWidth
            sx={{ mt: "10px", width: "24vw" }}
          >
            <DemoContainer
              components={["DatePicker"]}
              fullWidth
              sx={{ mt: "10px", width: "24vw" }}
            >
              <DatePicker
                fullWidth
                label="Select Date"
                onBlur={Formik.handleBlur}
                name="date"
                value={Formik.values.date ? dayjs(Formik.values.date) : null}
                onChange={(newValue) => Formik.setFieldValue("date", newValue)}
                sx={{ mt: "10px", width: "24vw" }}
              />
            </DemoContainer>
          </LocalizationProvider>
          {Formik.errors.date && Formik.touched.date ? (
            <p style={{ color: "red", textTransform: "capitalize" }}>
              {Formik.errors.date}
            </p>
          ) : null}
          <FormControl fullWidth sx={{ mt: "10px" }}>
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
                      {x.class_text} ({x.class_num})
                    </MenuItem>
                  );
                })}
            </Select>
          </FormControl>
          <FormControl fullWidth sx={{ mt: "10px" }}>
            <InputLabel id="demo-simple-select-label">Subject</InputLabel>
            <Select
              name="subject"
              onChange={Formik.handleChange}
              onBlur={Formik.handleBlur}
              label="Subject"
              variant="filled"
              fullWidth
              value={Formik.values.subject || ""}
            >
              <MenuItem value="">Select subject</MenuItem>
              {subjects &&
                subjects.map((x) => {
                  return (
                    <MenuItem key={x._id} value={x._id}>
                      {x.subject_name} ({x.subject_codename})
                    </MenuItem>
                  );
                })}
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
            variant="filled"
            fullWidth
            value={Formik.values.title || ""}
            sx={{ mt: "10px" }}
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
            variant="filled"
            fullWidth
            value={Formik.values.description || ""}
            sx={{ mt: "10px" }}
          />

          {Formik.errors.description && Formik.touched.description ? (
            <p style={{ color: "red", textTransform: "capitalize" }}>
              {Formik.errors.description}
            </p>
          ) : null}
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
              <TableCell align="right">Title</TableCell>
              <TableCell align="right">Description</TableCell>
              <TableCell align="right">Subject</TableCell>
              <TableCell align="right">Due Date</TableCell>
              <TableCell align="right">Action</TableCell>
              <TableCell align="right">View</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {assignments.map((assignment) => (
              <TableRow
                key={assignment._id}
                sx={{ "&:last-child td, &:last-child th": { border: 0 } }}
              >
                <TableCell align="right" component="th" scope="row">
                  {assignment.title}
                </TableCell>
                <TableCell align="right">{assignment.description}</TableCell>
                <TableCell align="right">
                  {assignment.subject?.subject_name} (
                  {assignment.subject?.subject_codename})
                </TableCell>
                <TableCell align="right">
                  {converDate(assignment.dueDate)}
                </TableCell>
                <TableCell align="right">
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
                        height: "27px", // relative to icon height
                        backgroundColor: "#000",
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
      </TableContainer>
    </>
  );
}
