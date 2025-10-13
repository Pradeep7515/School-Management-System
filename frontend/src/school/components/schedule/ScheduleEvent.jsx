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
import { Paper } from "@mui/material";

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
      try {
        const selectedDate = new Date(values.date);
        const [startH, startM] = values.period
          .split("-")[0]
          .split(":")
          .map(Number);
        const [endH, endM] = values.period.split("-")[1].split(":").map(Number);

        const startTime = new Date(selectedDate);
        startTime.setHours(startH, startM, 0, 0);
        const endTime = new Date(selectedDate);
        endTime.setHours(endH, endM, 0, 0);

        const now = new Date();

        // 1️⃣ Prevent past periods
        if (endTime < now) {
          handleMessageNew("Cannot schedule a period in the past.", "error");
          return;
        }

        // 2️⃣ Prevent lunch break
        if (startH === 13 && endH === 14) {
          handleMessageNew(
            "Cannot schedule during lunch break (1:00 PM - 2:00 PM).",
            "error"
          );
          return;
        }

        // 3️⃣ Frontend teacher conflict check
        const teacherConflict = existingPeriods.some((p) => {
          if (edit && p._id === selectedEventId) return false;
          const pStart = new Date(p.startTime);
          const pEnd = new Date(p.endTime);
          const sameDay = pStart.toDateString() === selectedDate.toDateString();
          if (!sameDay || p.teacher !== values.teacher) return false;
          return startTime < pEnd && endTime > pStart; // overlap
        });

        if (teacherConflict) {
          handleMessageNew(
            "Teacher is already assigned to another period at this time.",
            "error"
          );
          return;
        }

        console.log("true");
        const BACKEND_URL = edit
          ? `${baseApi}/schedule/update/${selectedEventId}`
          : `${baseApi}/schedule/create`;

        await axios.post(BACKEND_URL, {
          ...values,
          selectedClass,
          startTime,
          endTime,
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

      // Filter only active teachers
      const activeTeachers = teacherResp.data.data.filter(
        (t) => t.status === "active"
      );
      setTeachers(activeTeachers);
      setSubjects(subjectResp.data.data);
      setExistingPeriods(scheduleResp.data.data);
      console.log("activeTeachers", activeTeachers);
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
        .catch(() => handleMessageNew("Error deleting period", "error"));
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
    const selectedDate = new Date(Formik.values.date);
    const now = new Date();
    const [startH, startM] = start.split(":").map(Number);
    const [endH, endM] = end.split(":").map(Number);
    const periodStart = new Date(selectedDate);
    periodStart.setHours(startH, startM, 0, 0);
    const periodEnd = new Date(selectedDate);
    periodEnd.setHours(endH, endM, 0, 0);

    if (periodEnd < now) return { disabled: true, reason: "Past" };
    if (start === "13:00" && end === "14:00")
      return { disabled: true, reason: "Lunch Break" };

    for (let p of existingPeriods) {
      if (edit && p._id === selectedEventId) continue;
      const periodDay = new Date(p.startTime).toDateString();
      if (selectedDate.toDateString() !== periodDay) continue;
      const pStart =
        new Date(p.startTime).getHours() * 60 +
        new Date(p.startTime).getMinutes();
      const pEnd =
        new Date(p.endTime).getHours() * 60 + new Date(p.endTime).getMinutes();
      const newStart = startH * 60 + startM;
      const newEnd = endH * 60 + endM;
      if (newStart < pEnd && newEnd > pStart) {
        if (Formik.values.teacher && p.teacher === Formik.values.teacher)
          return { disabled: true, reason: "Teacher Busy" };
        return { disabled: true, reason: "Occupied" };
      }
    }
    return { disabled: false, reason: "" };
  };

  return (
    <Paper>
      <Box
        component="form"
        sx={{
          "& > :not(style)": { m: 1 },
          display: "flex",
          flexDirection: "column",
          width: "50vw",
          minHeight: "230px",
          margin: "auto",
        }}
        noValidate
        autoComplete="off"
        onSubmit={Formik.handleSubmit}
      >
        <Typography variant="h5" sx={{ textAlign: "center" }}>
          {edit ? "Edit Period" : "Add New Period"}
        </Typography>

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
          <InputLabel>Teachers</InputLabel>
          <Select
            value={Formik.values.teacher}
            name="teacher"
            onChange={Formik.handleChange}
            onBlur={Formik.handleBlur}
            disabled={!Formik.values.subject}
          >
            {teachers
              .filter((t) =>
                t.subjects?.some((subj) => subj._id === Formik.values.subject)
              )
              .map((t) => (
                <MenuItem key={t._id} value={t._id}>
                  {t.name}
                </MenuItem>
              ))}
          </Select>
        </FormControl>
        {Formik.errors.teacher && Formik.touched.teacher && (
          <p style={{ color: "red" }}>{Formik.errors.teacher}</p>
        )}
        <LocalizationProvider dateAdapter={AdapterDayjs}>
          <DemoContainer components={["DatePicker"]} sx={{ width: "100%" }}>
            <DatePicker
              label="Select Date"
              name="date"
              value={Formik.values.date ? dayjs(Formik.values.date) : null}
              onChange={(newValue) => Formik.setFieldValue("date", newValue)}
              disablePast
              sx={{ width: "100%" }} // makes the input field full width
            />
          </DemoContainer>
        </LocalizationProvider>

        <FormControl fullWidth>
          <InputLabel>Period</InputLabel>
          <Select
            value={Formik.values.period}
            name="period"
            onChange={Formik.handleChange}
            onBlur={Formik.handleBlur}
          >
            {periods.map((p) => {
              const { disabled, reason } = isPeriodDisabled(
                p.StartTime,
                p.EndTime
              );
              return (
                <MenuItem
                  key={p.id}
                  value={`${p.StartTime}-${p.EndTime}`}
                  disabled={disabled}
                >
                  {p.label} {disabled ? `(${reason})` : ""}
                </MenuItem>
              );
            })}
          </Select>
        </FormControl>
        {Formik.errors.period && Formik.touched.period && (
          <p style={{ color: "red" }}>{Formik.errors.period}</p>
        )}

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
    </Paper>
  );
}
