import React, { useState, useEffect } from "react";
import {
  Box,
  TextField,
  Button,
  Paper,
  Typography,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  IconButton,
} from "@mui/material";
import { Delete } from "@mui/icons-material";
import { useFormik } from "formik";
import { multiExamSchema } from "../../../yupSchema/multiExamSchema";
import axios from "axios";
import { baseApi } from "../../../environment";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs from "dayjs";
import MessageSnackbar from "../../../basc utility components/snackbar/MessageSnackbar";

export default function MultiExam() {
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [timeTables, setTimeTables] = useState([]);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");

  // Fetch classes and subjects
  const fetchClasses = async () => {
    const res = await axios.get(`${baseApi}/class/all`);
    setClasses(res.data.data);
  };

  const fetchSubjects = async () => {
    const res = await axios.get(`${baseApi}/subject/all`);
    setSubjects(res.data.data);
  };

  // Fetch all timetables
  const fetchTimeTables = async () => {
    // console.log("Fetching timetables...");
    const res = await axios.get(`${baseApi}/multiExam/all`);
    setTimeTables(res.data.data);
    // console.log("Fetched timetables:", res.data.data);
  };

  useEffect(() => {
    fetchClasses();
    fetchSubjects();
    fetchTimeTables();
  }, []);

  // Initial form values
  const initialValues = {
    standard: "",
    class: "",
    examType: "",
    exams: [
      {
        exam_date: "",
        subject: "",
        total_mark: "",
        pass_mark: "",
      },
    ],
  };

  const formik = useFormik({
    initialValues,
    validationSchema: multiExamSchema,
    onSubmit: async (values, { resetForm }) => {
      try {
        const formData = new FormData();
        formData.append("standard", values.standard);
        formData.append("class", values.class);
        formData.append("examType", values.examType);
        formData.append("exams", JSON.stringify(values.exams));

        await axios.post(`${baseApi}/multiExam/create`, formData);
        setMessage("Exam timetable created successfully");
        setMessageType("success");
        resetForm();
        fetchTimeTables();
      } catch (err) {
        console.error(err);
        setMessage("Error creating exam timetable");
        setMessageType("error");
      }
    },
  });

  const addExamRow = () => {
    formik.setFieldValue("exams", [
      ...formik.values.exams,
      { exam_date: "", subject: "", total_mark: "", pass_mark: "" },
    ]);
  };

  const removeExamRow = (index) => {
    const newRows = formik.values.exams.filter((_, i) => i !== index);
    formik.setFieldValue("exams", newRows);
  };

  // Delete timetable record
  const deleteTimeTable = async (id) => {
    if (window.confirm("Are you sure you want to delete this timetable?")) {
      try {
        await axios.delete(`${baseApi}/multiExam/delete/${id}`);
        setMessage("Timetable deleted successfully");
        setMessageType("success");
        fetchTimeTables();
      } catch (err) {
        console.error(err);
        setMessage("Error deleting timetable");
        setMessageType("error");
      }
    }
  };

  const [standards, setStandards] = useState([]);

  const fetchStandard = () => {
    axios
      .get(`${baseApi}/standard/all`)
      .then((resp) => {
        // console.log(resp);
        setStandards(resp.data.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  useEffect(() => {
    fetchStandard();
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

      {/* FORM SECTION */}
      <Paper sx={{ p: 3, mb: 5 }}>
        <Typography variant="h4" align="center">
          Create Exam Timetable
        </Typography>

        <form onSubmit={formik.handleSubmit}>
          <TextField
            fullWidth
            label="Exam Type"
            name="examType"
            value={formik.values.examType}
            onChange={formik.handleChange}
            sx={{ mb: 2 }}
          />
          {formik.errors.examType && formik.touched.examType && (
            <p style={{ color: "red" }}>{formik.errors.examType}</p>
          )}
          {/* ONE-TIME STANDARD FIELD */}
          <FormControl fullWidth sx={{ mt: 2 }}>
            <InputLabel id="demo-simple-select-label">
              Select Standard
            </InputLabel>
            <Select
              label="Select Standard"
              onChange={(e) => {
                formik.setFieldValue("standard", e.target.value);
              }}
              value={formik.values.standard}
            >
              <MenuItem value="">Select class</MenuItem>
              {standards &&
                standards.map((x) => {
                  return (
                    <MenuItem key={x._id} value={x._id}>
                      {x.standard}
                    </MenuItem>
                  );
                })}
            </Select>
          </FormControl>
          {formik.errors.standard && formik.touched.standard ? (
            <p style={{ color: "red", textTransform: "capitalize" }}>
              {formik.errors.standard}
            </p>
          ) : null}

          {/* ONE-TIME CLASS SELECT */}
          <FormControl fullWidth sx={{ mt: 2 }}>
            <InputLabel>Class</InputLabel>
            <Select
              name="class"
              value={formik.values.class}
              onChange={formik.handleChange}
            >
              <MenuItem value="">Select Class</MenuItem>
              {classes
                .filter((c) => c.class_standard?._id === formik.values.standard)
                .map((c) => (
                  <MenuItem key={c._id} value={c._id}>
                    {c.class_standard?.standard} ({c.class_section})
                  </MenuItem>
                ))}
            </Select>
          </FormControl>
          {formik.errors.class && formik.touched.class && (
            <p style={{ color: "red" }}>{formik.errors.class}</p>
          )}

          <Typography variant="h6" sx={{ mt: 3 }}>
            Exam Details
          </Typography>

          {formik.values.exams.map((exam, index) => (
            <Box
              key={index}
              sx={{
                border: "1px solid #ccc",
                p: 2,
                mt: 2,
                borderRadius: 2,
              }}
            >
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DatePicker
                  label="Exam Date"
                  value={exam.exam_date ? dayjs(exam.exam_date) : null}
                  onChange={(newValue) =>
                    formik.setFieldValue(`exams[${index}].exam_date`, newValue)
                  }
                  sx={{ mb: 2, width: "100%" }}
                />
              </LocalizationProvider>

              <FormControl fullWidth sx={{ mb: 2 }}>
                <InputLabel>Subject</InputLabel>
                <Select
                  name={`exams[${index}].subject`}
                  value={exam.subject}
                  onChange={formik.handleChange}
                >
                  <MenuItem value="">Select Subject</MenuItem>
                  {subjects.map((s) => (
                    <MenuItem key={s._id} value={s._id}>
                      {s.subject_name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <TextField
                fullWidth
                label="Total Marks"
                name={`exams[${index}].total_mark`}
                value={exam.total_mark}
                onChange={formik.handleChange}
                sx={{ mb: 2 }}
              />
              <TextField
                fullWidth
                label="Pass Marks"
                name={`exams[${index}].pass_mark`}
                value={exam.pass_mark}
                onChange={formik.handleChange}
                sx={{ mb: 2 }}
              />

              {formik.values.exams.length > 1 && (
                <Button
                  variant="outlined"
                  color="error"
                  onClick={() => removeExamRow(index)}
                >
                  Remove
                </Button>
              )}
            </Box>
          ))}

          <Button
            type="button"
            onClick={addExamRow}
            sx={{ mt: 3 }}
            variant="outlined"
          >
            + Add Another Exam
          </Button>

          <Button
            type="submit"
            variant="contained"
            sx={{ mt: 3, ml: 2 }}
            color="primary"
          >
            Submit
          </Button>
        </form>
      </Paper>

      {/* TIMETABLE TEMPLATE BELOW */}
      <>
        {timeTables.length === 0 ? (
          <Typography>No timetables found.</Typography>
        ) : (
          timeTables.map((t) => (
            <Paper key={t._id} sx={{ p: 3, mb: 4, boxShadow: 3 }}>
              <Typography variant="h5" sx={{ mb: 1 }}>
                📘 Exam Time Table -{" "}
                {t.examType?.charAt(0).toUpperCase() +
                  t.examType?.slice(1).toLowerCase()}
              </Typography>

              {/* Header info for each timetable */}
              <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                <Typography
                  variant="subtitle1"
                  sx={{ mb: 2, color: "text.secondary" }}
                >
                  Standard: <strong>{t.standard?.standard}</strong> | Class:{" "}
                  <strong>{t.class?.class_section}</strong>
                </Typography>

                <Button
                  variant="outlined"
                  color="error"
                  onClick={() => deleteTimeTable(t._id)}
                >
                  Delete Table
                </Button>
              </Box>

              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Subject</TableCell>
                    <TableCell>Exam Date</TableCell>
                    <TableCell>Total Mark</TableCell>
                    <TableCell>Pass Mark</TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {t.exams.map((e, idx) => (
                    <TableRow key={`${t._id}-${idx}`}>
                      <TableCell>{e.subject?.subject_name}</TableCell>
                      <TableCell>
                        {dayjs(e.exam_date).format("DD-MM-YYYY")}
                      </TableCell>
                      <TableCell>{e.total_mark}</TableCell>
                      <TableCell>{e.pass_mark}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Paper>
          ))
        )}
      </>
    </>
  );
}
