import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import { useFormik } from "formik";
import { periodSchema } from "../../../yupSchema/periodSchema";
import { useEffect } from "react";
import { useState } from "react";
import axios from "axios";
import { baseApi } from "../../../environment";
import dayjs from "dayjs";
import Button from "@mui/material/Button";
import { DemoContainer } from "@mui/x-date-pickers/internals/demo";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import Typography from "@mui/material/Typography";

export default function ScheduleEvent() {
  const periods = [
    {
      id: 1,
      label: "Period 1 (10:00 AM - 11:00 AM)",
      StartTime: "10:00",
      EndTime: "11:00",
    },
    {
      id: 2,
      label: "Period 2 (11:00 AM - 12:00 PM)",
      StartTime: "11:00",
      EndTime: "12:00",
    },
    {
      id: 3,
      label: "Period 3 (12:00 PM - 1:00 PM)",
      StartTime: "12:00",
      EndTime: "13:00",
    },
    {
      id: 4,
      label: "Period 4 (1:00 PM - 2:00 PM)",
      StartTime: "13:00",
      EndTime: "14:00",
    },
    {
      id: 5,
      label: "Period 5 (2:00 PM - 3:00 PM)",
      StartTime: "14:00",
      EndTime: "15:00",
    },
    {
      id: 6,
      label: "Period 6 (3:00 PM - 4:00 PM)",
      StartTime: "15:00",
      EndTime: "16:00",
    },
  ];

  const [teachers, setTeachers] = useState([]);
  const [subjects, setSubjects] = useState([]);

  const initialValues = {
    email: "",
    teacher: "",
    subject: "",
    period: "",
    date: new Date(),
  };
  const Formik = useFormik({
    initialValues,
    validationSchema: periodSchema,
    onSubmit: (values) => {
      console.log(values);
    },
  });

  const fetchData = async () => {
    const teacherResponse = await axios.get(`${baseApi}/teacher/all`, {
      params: {},
    });
    setTeachers(teacherResponse.data.data);
    const subjectResponse = await axios.get(`${baseApi}/subject/all`, {
      params: {},
    });
    setSubjects(subjectResponse.data.data);
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <>
      <Box
        component="form"
        sx={{
          "& > :not(style)": { m: 1 },
          display: "flex",
          flexDirection: "column",
          width: "50vw",
          minHeight: "230px",
          margin: "auto",
          background: "#fff",
        }}
        noValidate
        autoComplete="off"
        onSubmit={Formik.handleSubmit}
      >
        <Typography variant="h5" sx={{ textAlign: "center" }}>
          Add New Period
        </Typography>
        <FormControl fullWidth>
          <InputLabel>Teachers</InputLabel>
          <Select
            value={Formik.values.teacher}
            label="Teachers"
            name="teacher"
            onChange={Formik.handleChange}
            onBlur={Formik.handleBlur}
          >
            {teachers &&
              teachers.map((x) => {
                return (
                  <MenuItem key={x._id} value={x._id}>
                    {x.name}
                  </MenuItem>
                );
              })}
          </Select>
        </FormControl>

        {Formik.errors.teacher && Formik.touched.teacher ? (
          <p style={{ color: "red", textTransform: "capitalize" }}>
            {Formik.errors.teacher}
          </p>
        ) : null}

        <FormControl fullWidth>
          <InputLabel>Subjects</InputLabel>
          <Select
            value={Formik.values.subject}
            label="Subjects"
            name="subject"
            onChange={Formik.handleChange}
            onBlur={Formik.handleBlur}
          >
            {subjects &&
              subjects.map((x) => {
                return (
                  <MenuItem key={x._id} value={x._id}>
                    {x.subject_name}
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
        <FormControl fullWidth>
          <InputLabel>Period</InputLabel>
          <Select
            value={Formik.values.period}
            label="Period"
            name="period"
            onChange={Formik.handleChange}
            onBlur={Formik.handleBlur}
          >
            {periods &&
              periods.map((x) => {
                return (
                  <MenuItem key={x.id} value={[x.StartTime, x.EndTime]}>
                    {x.label}
                  </MenuItem>
                );
              })}
          </Select>
        </FormControl>

        {Formik.errors.period && Formik.touched.period ? (
          <p style={{ color: "red", textTransform: "capitalize" }}>
            {Formik.errors.period}
          </p>
        ) : null}

        <LocalizationProvider dateAdapter={AdapterDayjs}>
          <DemoContainer components={["DatePicker"]}>
            <DatePicker
              label="Select Date"
              onChange={Formik.handleChange}
              onBlur={Formik.handleBlur}
              name="date"
              value={dayjs(Formik.values.date)}
            />
          </DemoContainer>
        </LocalizationProvider>

        <Button type="submit" variant="contained">
          Submit
        </Button>
      </Box>
    </>
  );
}
