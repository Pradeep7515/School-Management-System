import { Calendar, momentLocalizer } from "react-big-calendar";
import "react-big-calendar/lib/css/react-big-calendar.css";
import moment from "moment";
import { useState, useEffect } from "react";
import axios from "axios";
import { baseApi } from "../../../environment";
import {
  Button,
  ButtonGroup,
  Box,
  Select,
  MenuItem,
  Typography,
} from "@mui/material";
import MessageSnackbar from "../../../basc utility components/snackbar/MessageSnackbar";
import ScheduleEvent from "./ScheduleEvent";

const localizer = momentLocalizer(moment);

export default function Schedule() {
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState("");
  const [events, setEvents] = useState([]);
  const [newPeriod, setNewPeriod] = useState(false);
  const [edit, setEdit] = useState(false);
  const [selectedEventId, setSelectedEventId] = useState("");

  const [date, setDate] = useState(new Date());
  const [view, setView] = useState("week");

  const handleMessageClose = () => setMessage("");
  const handleMessageNew = (msg, type) => {
    setMessage(msg);
    setMessageType(type);
  };

  // Fetch classes
  const fetchClasses = async () => {
    try {
      const resp = await axios.get(`${baseApi}/class/all`);
      setClasses(resp.data.data || []);
      // Select the first class by _id
      setSelectedClass(resp.data.data[0]?._id || "");
    } catch (error) {
      console.error("Error fetching classes:", error);
    }
  };

  useEffect(() => {
    fetchClasses();
  }, []);

  // Fetch schedules whenever selectedClass or message changes
  useEffect(() => {
    if (!selectedClass) return;

    const fetchSchedules = async () => {
      try {
        const resp = await axios.get(
          `${baseApi}/schedule/fetch-with-class/${selectedClass}`
        );
        // Map to react-big-calendar events
        const resData = (resp.data.data || []).map((x) => ({
          id: x._id,
          title: `Subject: ${x.subject?.subject_name || "N/A"}, Teacher: ${
            x.teacher?.name || "N/A"
          }`,
          start: new Date(x.startTime),
          end: new Date(x.endTime),
        }));
        setEvents(resData);
      } catch (err) {
        console.error("Error fetching schedules:", err);
      }
    };

    fetchSchedules();
  }, [selectedClass, message]);

  const handleEventClose = () => {
    setNewPeriod(false);
    setEdit(false);
    setSelectedEventId("");
  };

  const handleSelectEvent = (e) => {
    setEdit(true);
    setSelectedEventId(e.id);
  };

  const getCalendarTitle = () => {
    switch (view) {
      case "day":
        return moment(date).format("dddd, MMMM D, YYYY");
      case "week":
        const startOfWeek = moment(date).startOf("week").format("MMM D");
        const endOfWeek = moment(date).endOf("week").format("MMM D, YYYY");
        return `${startOfWeek} - ${endOfWeek}`;
      case "month":
        return moment(date).format("MMMM YYYY");
      case "agenda":
        return "Agenda View";
      default:
        return "";
    }
  };

  return (
    <>
      {message && (
        <MessageSnackbar
          message={message}
          messageType={messageType}
          handleClose={handleMessageClose}
        />
      )}

      <Typography variant="h4" gutterBottom>
        Schedule
      </Typography>

      <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
        <Typography sx={{ mr: 2 }}>Class</Typography>
        <Select
          value={selectedClass}
          onChange={(e) => setSelectedClass(e.target.value)}
          sx={{ width: "180px", mr: 2 }}
        >
          {classes.map((cls) => (
            <MenuItem key={cls._id} value={cls._id}>
              {cls.class_text} ({cls.class_num})
            </MenuItem>
          ))}
        </Select>
        <Button variant="contained" onClick={() => setNewPeriod(true)}>
          Add New Period
        </Button>
      </Box>

      {(newPeriod || edit) && (
        <ScheduleEvent
          selectedClass={selectedClass}
          handleEventClose={handleEventClose}
          handleMessageNew={handleMessageNew}
          edit={edit}
          selectedEventId={selectedEventId}
        />
      )}

      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 2,
        }}
      >
        <ButtonGroup variant="outlined">
          <Button
            onClick={() => setDate(moment(date).subtract(1, view).toDate())}
          >
            Back
          </Button>
          <Button onClick={() => setDate(new Date())}>Today</Button>
          <Button onClick={() => setDate(moment(date).add(1, view).toDate())}>
            Next
          </Button>
        </ButtonGroup>

        <Typography variant="h6" sx={{ textAlign: "center" }}>
          {getCalendarTitle()}
        </Typography>

        <Select
          value={view}
          onChange={(e) => setView(e.target.value)}
          sx={{ ml: 2 }}
        >
          <MenuItem value="day">Day</MenuItem>
          <MenuItem value="week">Week</MenuItem>
          <MenuItem value="month">Month</MenuItem>
          <MenuItem value="agenda">Agenda</MenuItem>
        </Select>
      </Box>

      <Calendar
        localizer={localizer}
        events={events}
        date={date}
        view={view}
        onNavigate={(newDate) => setDate(newDate)}
        onView={(newView) => setView(newView)}
        views={["day", "week", "month", "agenda"]}
        step={30}
        timeslots={1}
        min={new Date(1970, 1, 1, 10, 0, 0)}
        max={new Date(1970, 1, 1, 17, 0, 0)}
        startAccessor="start"
        endAccessor="end"
        onSelectEvent={handleSelectEvent}
        showMultiDayTimes
        toolbar={false}
        style={{ height: "80vh", width: "100%" }}
      />
    </>
  );
}
