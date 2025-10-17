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

//date picker
import { DemoContainer } from "@mui/x-date-pickers/internals/demo";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { useFormik } from "formik";
import { examinationSchema } from "../../../yupSchema/examinationSchema";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import dayjs from "dayjs";
import MessageSnackbar from "../../../basc utility components/snackbar/MessageSnackbar";
import { Link } from "react-router-dom";
import { TablePagination } from "@mui/material";

export default function ExaminationsTable() {
  const [examinations, setExaminations] = useState([]);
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

  const initialValues = {
    date: "",
    subject: "",
    examtype: "", // not examType
    total_mark: "",
    pass_mark: "",
  };

  const Formik = useFormik({
    initialValues,
    validationSchema: examinationSchema,
    onSubmit: async (values) => {
      try {
        let URL = `${baseApi}/examination/create`;
        if (editId) {
          URL = `${baseApi}/examination/update/${editId}`;
        }
        console.log("Examination Data", values);
        const response = await axios.post(URL, {
          date: values.date,
          subjectId: values.subject,
          examtype: values.examtype,
          classId: selectedClass,
          total_mark: values.total_mark,
          pass_mark: values.pass_mark,
        });
        console.log("Exam created successfully", response.data);
        if (editId) {
          setMessage("Exam updated successfully");
        } else {
          setMessage("Exam created successfully");
        }
        setMessageType("success");
        Formik.resetForm();
        // setSelectedClass("");
      } catch (error) {
        console.log("Error creating exam", error);
        if (editId) {
          setMessage("Error updating exam");
        } else {
          setMessage("Error creating exam");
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

  const fetchExaminations = async () => {
    try {
      if (selectedClass) {
        const response = await axios.get(
          `${baseApi}/examination/class/${selectedClass}`
        );
        setExaminations(response.data.data);
        console.log("Examinations", response.data.data);
        console.log(selectedClass);
      }
    } catch (error) {
      console.log("ERROR-> Seveing Fetch Examinations", error);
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

    const selectedExamination = examinations.filter((x) => x._id === id);
    Formik.setFieldValue("date", selectedExamination[0].examDate);
    Formik.setFieldValue("subject", selectedExamination[0].subject._id);
    Formik.setFieldValue("examtype", selectedExamination[0].examtype);
    Formik.setFieldValue("total_mark", selectedExamination[0].total_mark);
    Formik.setFieldValue("pass_mark", selectedExamination[0].pass_mark);
    console.log(selectedExamination);
  };

  const handleDelete = async (id) => {
    if (confirm("Are you sure you want to delete this exam?")) {
      const response = await axios.delete(
        `${baseApi}/examination/delete/${id}`
      );
      console.log(response.data);
      setMessage("Exam deleted successfully");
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
    fetchExaminations();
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
      <Paper sx={{ mb: "20px" }}>
        <Box>
          <FormControl sx={{ minWidth: "210px", mt: "10px" }}>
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
        </Box>
      </Paper>
      <Paper>
        <Box
          component="form"
          noValidate
          autoComplete="off"
          onSubmit={Formik.handleSubmit}
          sx={{
            "& > :not(style)": { m: 1 },
            display: "flex",
            flexDirection: "column",
            width: "50vw",
            margin: "auto",
          }}
        >
          {editId ? (
            <Typography variant="h4" sx={{ textAlign: "center" }}>
              Edit Exam
            </Typography>
          ) : (
            <Typography variant="h4" sx={{ textAlign: "center" }}>
              Add New Exam
            </Typography>
          )}
          <LocalizationProvider dateAdapter={AdapterDayjs} fullWidth>
            <DemoContainer components={["DatePicker"]} fullWidth>
              <DatePicker
                fullWidth
                label="Select Date"
                onBlur={Formik.handleBlur}
                name="date"
                value={Formik.values.date ? dayjs(Formik.values.date) : null}
                onChange={(newValue) => Formik.setFieldValue("date", newValue)}
                sx={{ width: "100%" }}
              />
            </DemoContainer>
          </LocalizationProvider>
          {Formik.errors.date && Formik.touched.date ? (
            <p style={{ color: "red", textTransform: "capitalize" }}>
              {Formik.errors.date}
            </p>
          ) : null}
          <FormControl sx={{ mt: "10px" }}>
            <InputLabel id="demo-simple-select-label">Subject</InputLabel>
            <Select
              name="subject"
              onChange={Formik.handleChange}
              onBlur={Formik.handleBlur}
              label="Subject"
              variant="outlined"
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
            name="examtype"
            onChange={Formik.handleChange}
            onBlur={Formik.handleBlur}
            label="Exam Type"
            variant="outlined"
            value={Formik.values.examtype || ""}
            sx={{ mt: "10px" }}
          />

          {Formik.errors.examtype && Formik.touched.examtype ? (
            <p style={{ color: "red", textTransform: "capitalize" }}>
              {Formik.errors.examtype}
            </p>
          ) : null}
          <TextField
            name="total_mark"
            onChange={Formik.handleChange}
            onBlur={Formik.handleBlur}
            label="Total Mark"
            variant="outlined"
            value={Formik.values.total_mark || ""}
            sx={{ mt: "10px" }}
          />

          {Formik.errors.total_mark && Formik.touched.total_mark ? (
            <p style={{ color: "red", textTransform: "capitalize" }}>
              {Formik.errors.total_mark}
            </p>
          ) : null}
          <TextField
            name="pass_mark"
            onChange={Formik.handleChange}
            onBlur={Formik.handleBlur}
            label="Pass Mark"
            variant="outlined"
            value={Formik.values.pass_mark || ""}
            sx={{ mt: "10px" }}
          />

          {Formik.errors.pass_mark && Formik.touched.pass_mark ? (
            <p style={{ color: "red", textTransform: "capitalize" }}>
              {Formik.errors.pass_mark}
            </p>
          ) : null}
          <Button sx={{ mt: "20px" }} type="submit" variant="contained">
            Submit
          </Button>
          {editId && (
            <Button
              sx={{ mt: "20px" }}
              type="button"
              onClick={handleEditCancel}
              variant="outlined"
            >
              Cancel
            </Button>
          )}
        </Box>
      </Paper>
      <TableContainer component={Paper} sx={{ mt: 4 }}>
        <Table sx={{ minWidth: 650 }} aria-label="simple table">
          <TableHead>
            <TableRow>
              <TableCell align="right">Exam Date</TableCell>
              <TableCell align="right">Subject</TableCell>
              <TableCell align="right">Exam Type</TableCell>
              <TableCell align="right">Total Mark</TableCell>
              <TableCell align="right">Pass Mark</TableCell>
              <TableCell align="right">Action</TableCell>
              <TableCell align="right">Status</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {examinations
              .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
              .map((examination) => (
                <TableRow
                  key={examination._id}
                  sx={{ "&:last-child td, &:last-child th": { border: 0 } }}
                >
                  <TableCell align="right" component="th" scope="row">
                    {converDate(examination.examDate)}
                  </TableCell>
                  <TableCell align="right">
                    {examination.subject?.subject_name} (
                    {examination.subject?.subject_codename})
                  </TableCell>
                  <TableCell align="right">{examination.examtype}</TableCell>
                  <TableCell align="right">{examination.total_mark}</TableCell>
                  <TableCell align="right">{examination.pass_mark}</TableCell>
                  <TableCell align="right">
                    <Button
                      variant="contained"
                      color="primary"
                      onClick={() => handleEdit(examination._id)}
                      sx={{ backgroundColor: "#55d8c1", marginRight: "5px" }}
                    >
                      Edit
                    </Button>
                    <Button
                      variant="contained"
                      color="primary"
                      onClick={() => handleDelete(examination._id)}
                      sx={{ backgroundColor: "tomato", marginRight: "5px" }}
                    >
                      Delete
                    </Button>
                  </TableCell>
                  <TableCell align="right">
                    <Button
                      component={Link}
                      to={`/school/examinations/${examination.class?._id}/${examination._id}`}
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
          rowsPerPageOptions={[2, 5, 10, 25]}
          component="div"
          count={examinations.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </TableContainer>
    </>
  );
}
