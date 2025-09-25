import Box from "@mui/material/Box";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import { useFormik } from "formik";
import { periodSchema } from "../../../yupSchema/periodSchema";
import { useEffect, useState } from "react";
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
  const [existingPeriods, setExistingPeriods] = useState([]);

  const initialValues = {
    teacher: "",
    subject: "",
    period: "",
    date: new Date(),
  };
  const Formik = useFormik({
    initialValues,
    validationSchema: periodSchema,
    onSubmit: async (values) => {
      const date = new Date(values.date);
      const [startTime, endTime] = values.period.split("-");
      const BACKEND_URL = edit
        ? `${baseApi}/schedule/update/${selectedEventId}`
        : `${baseApi}/schedule/create`;

      try {
        await axios.post(BACKEND_URL, {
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
        });
        Formik.resetForm();
        handleEventClose();
        handleMessageNew(
          edit ? "Period updated successfully" : "Period added successfully",
          "success"
        );
      } catch (error) {
        console.error(error);
        handleMessageNew(
          error.response?.data?.message || "Error adding/updating period",
          "error"
        );
      }
    },
  });

  // Fetch teachers, subjects, and existing schedules
  const fetchData = async () => {
    try {
      const [teacherResp, subjectResp, scheduleResp] = await Promise.all([
        axios.get(`${baseApi}/teacher/all`),
        axios.get(`${baseApi}/subject/all`),
        selectedClass
          ? axios.get(`${baseApi}/schedule/fetch-with-class/${selectedClass}`)
          : Promise.resolve({ data: { data: [] } }),
      ]);

      setTeachers(teacherResp.data.data);
      setSubjects(subjectResp.data.data);
      setExistingPeriods(scheduleResp.data.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchData();
  }, [selectedClass]);

  const dateFormat = (date) => {
    const h = date.getHours();
    const m = date.getMinutes();
    return `${h}:${m < 10 ? "0" : ""}${m}`;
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
          handleMessageNew(resp.data.message, "success");
          handleCancel();
        })
        .catch((err) => {
          console.error(err);
          handleMessageNew("Error deleting period", "error");
        });
    }
  };

  useEffect(() => {
    if (selectedEventId) {
      axios.get(`${baseApi}/schedule/fetch/${selectedEventId}`).then((resp) => {
        const data = resp.data.data;
        Formik.setFieldValue("teacher", data.teacher);
        Formik.setFieldValue("subject", data.subject);
        const start = new Date(data.startTime);
        const end = new Date(data.endTime);
        Formik.setFieldValue(
          "period",
          `${dateFormat(start)}-${dateFormat(end)}`
        );
        Formik.setFieldValue("date", start);
      });
    }
  }, [selectedEventId]);

  const isPeriodDisabled = (start, end) => {
    return existingPeriods.some((p) => {
      if (edit && p._id === selectedEventId) return false; // ignore current editing period
      const pStart =
        new Date(p.startTime).getHours() * 60 +
        new Date(p.startTime).getMinutes();
      const pEnd =
        new Date(p.endTime).getHours() * 60 + new Date(p.endTime).getMinutes();
      const newStart =
        parseInt(start.split(":")[0]) * 60 + parseInt(start.split(":")[1]);
      const newEnd =
        parseInt(end.split(":")[0]) * 60 + parseInt(end.split(":")[1]);
      return newStart < pEnd && newEnd > pStart;
    });
  };

  return (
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
        {edit ? "Edit Period" : "Add New Period"}
      </Typography>

      <FormControl fullWidth>
        <InputLabel>Teachers</InputLabel>
        <Select
          value={Formik.values.teacher}
          name="teacher"
          onChange={Formik.handleChange}
          onBlur={Formik.handleBlur}
        >
          {teachers.map((t) => (
            <MenuItem key={t._id} value={t._id}>
              {t.name}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
      {Formik.errors.teacher && Formik.touched.teacher && (
        <p style={{ color: "red" }}>{Formik.errors.teacher}</p>
      )}

      <FormControl fullWidth>
        <InputLabel>Subjects</InputLabel>
        <Select
          value={Formik.values.subject}
          name="subject"
          onChange={Formik.handleChange}
          onBlur={Formik.handleBlur}
        >
          {subjects.map((s) => (
            <MenuItem key={s._id} value={s._id}>
              {s.subject_name}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
      {Formik.errors.subject && Formik.touched.subject && (
        <p style={{ color: "red" }}>{Formik.errors.subject}</p>
      )}

      <FormControl fullWidth>
        <InputLabel>Period</InputLabel>
        <Select
          value={Formik.values.period}
          name="period"
          onChange={Formik.handleChange}
          onBlur={Formik.handleBlur}
        >
          {periods.map((p) => (
            <MenuItem
              key={p.id}
              value={`${p.StartTime}-${p.EndTime}`}
              disabled={isPeriodDisabled(p.StartTime, p.EndTime)}
            >
              {p.label}{" "}
              {isPeriodDisabled(p.StartTime, p.EndTime) ? "(Occupied)" : ""}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
      {Formik.errors.period && Formik.touched.period && (
        <p style={{ color: "red" }}>{Formik.errors.period}</p>
      )}

      <LocalizationProvider dateAdapter={AdapterDayjs}>
        <DemoContainer components={["DatePicker"]}>
          <DatePicker
            label="Select Date"
            name="date"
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
  );
}
