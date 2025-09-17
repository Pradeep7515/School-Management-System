import Box from "@mui/material/Box";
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
import React from "react";

export default function ScheduleEvent({
  selectedClass,
  handleEventClose,
  handleMessageNew,
  edit,
  selectedEventId,
}) {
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
      label: "Lunch Break(1:00 PM - 2:00 PM)",
      StartTime: "13:00",
      EndTime: "14:00",
    },
    {
      id: 5,
      label: "Period 4 (2:00 PM - 3:00 PM)",
      StartTime: "14:00",
      EndTime: "15:00",
    },
    {
      id: 6,
      label: "Period 5 (3:00 PM - 4:00 PM)",
      StartTime: "15:00",
      EndTime: "16:00",
    },
    {
      id: 7,
      label: "Period 6 (4:00 PM - 5:00 PM)",
      StartTime: "16:00",
      EndTime: "17:00",
    },
  ];

  const [teachers, setTeachers] = useState([]);
  const [subjects, setSubjects] = useState([]);

  const initialValues = {
    teacher: "",
    subject: "",
    period: "",
    date: new Date(),
  };
  const Formik = useFormik({
    initialValues,
    validationSchema: periodSchema,
    onSubmit: (values) => {
      let date = new Date(values.date);
      let startTime = values.period.split("-")[0];
      let endTime = values.period.split("-")[1];
      let BACKEND_URL = `${baseApi}/schedule/create`;

      if (edit) {
        BACKEND_URL = `${baseApi}/schedule/update/${selectedEventId}`;
      }
      axios
        .post(BACKEND_URL, {
          ...values,
          selectedClass,
          startTime: new Date(date).setHours(
            startTime.split(":")[0],
            startTime.split(":")[1]
          ),
          endTime: new Date(date).setHours(
            endTime.split(":")[0],
            endTime.split(":")[1]
          ),
        })
        .then((resp) => {
          console.log(resp);
          Formik.resetForm();
          handleEventClose();
          handleMessageNew(resp.data.message, "success");
        })
        .catch((error) => {
          console.log(error);
          handleMessageNew("Error adding new period", "error");
        });
    },
  });

  const fetchData = async () => {
    const teacherResponse = await axios.get(`${baseApi}/teacher/all`, {
      params: {},
    });
    setTeachers(teacherResponse.data.data);
    const subjectResponse = await axios.get(`${baseApi}/subject/all`);
    setSubjects(subjectResponse.data.data);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const dateFormat = (date) => {
    const dateHours = date.getHours();
    const dateMinutes = date.getMinutes();
    return `${dateHours}:${dateMinutes < 10 ? "0" : ""}${dateMinutes}`;
  };

  const handleCancel = () => {
    handleEventClose();
    Formik.resetForm();
  };

  const handleDelete = () => {
    if (confirm("Are you sure you want to delete this period?")) {
      axios
        .delete(`${baseApi}/schedule/delete/${selectedEventId}`)
        .then((resp) => {
          console.log(resp);
          handleMessageNew(resp.data.message, "success");
          // Formik.resetForm();
          handleCancel();
        })
        .catch((error) => {
          console.log(error);
          handleMessageNew("Error deleting period", "error");
        });
    }
  };

  useEffect(() => {
    if (selectedEventId) {
      axios
        .get(`${baseApi}/schedule/fetch/${selectedEventId}`)
        .then((resp) => {
          console.log(resp.data.data);
          Formik.setFieldValue("teacher", resp.data.data.teacher);
          Formik.setFieldValue("subject", resp.data.data.subject);
          let start = new Date(resp.data.data.startTime);
          let end = new Date(resp.data.data.endTime);
          const finalFormatedTime = dateFormat(start) + "-" + dateFormat(end);
          Formik.setFieldValue("period", finalFormatedTime);
          Formik.setFieldValue("date", start);
        })
        .catch((error) => {
          console.log(error);
        });
    }
  }, [selectedEventId]);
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
        {edit ? (
          <Typography variant="h5" sx={{ textAlign: "center" }}>
            Edit Period
          </Typography>
        ) : (
          <Typography variant="h5" sx={{ textAlign: "center" }}>
            Add New Period
          </Typography>
        )}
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
                  <MenuItem key={x.id} value={`${x.StartTime}-${x.EndTime}`}>
                    {x.label}{" "}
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
              onBlur={Formik.handleBlur}
              name="date"
              // onChange={Formik.handleChange}
              // value={dayjs(Formik.values.date)}
              value={Formik.values.date ? dayjs(Formik.values.date) : null}
              onChange={(newValue) => Formik.setFieldValue("date", newValue)}
            />
          </DemoContainer>
        </LocalizationProvider>

        <Button type="submit" variant="contained">
          Submit
        </Button>
        <Button
          type="button"
          variant="contained"
          sx={{ backgroundColor: "red", color: "white" }}
          onClick={handleDelete}
        >
          Delete
        </Button>
        <Button type="button" variant="outlined" onClick={handleCancel}>
          Cancel
        </Button>
      </Box>
    </>
  );
}
