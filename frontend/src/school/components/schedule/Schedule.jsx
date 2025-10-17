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
  Tooltip,
} from "@mui/material";
import MessageSnackbar from "../../../basc utility components/snackbar/MessageSnackbar";
import ScheduleEvent from "./ScheduleEvent";

const localizer = momentLocalizer(moment);

export default function Schedule() {
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState("");
  const [events, setEvents] = useState([]);
  const [newPeriod, setNewPeriod] = useState(false);
  const [edit, setEdit] = useState(false);
  const [selectedEventId, setSelectedEventId] = useState("");

  const [date, setDate] = useState(new Date());
  const [view, setView] = useState("week");

  // Success and Error Message
  const [message, setMessage] = React.useState("");
  const [messageType, setMessageType] = React.useState("success");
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

        console.log("resp sample:", (resp.data.data || [])[0]);

        // Map DB events (use effectiveTeacher from server if provided)
        const resData = (resp.data.data || []).map((x) => {
          const original = x.teacher;
          const effective = x.effectiveTeacher || original;
          const isProxy =
            effective?._id && original?._id && effective._id !== original._id;

          const teacherLabel = effective?.name || effective?.email || "N/A";

          return {
            id: x._id,
            title: `Subject: ${
              x.subject?.subject_name || "N/A"
            }, Teacher: ${teacherLabel}`,
            start: new Date(x.startTime),
            end: new Date(x.endTime),
            type: "class",
          };
        });

        // 👉 Add static Lunch Break (always from 1pm - 2pm same day)
        const lunchEvents = [];
        const startOfWeek = moment(date).startOf("week");
        for (let i = 0; i < 7; i++) {
          const day = startOfWeek.clone().add(i, "days");
          lunchEvents.push({
            id: `lunch-${i}`,
            title: "🍴 Lunch Break",
            start: new Date(day.year(), day.month(), day.date(), 13, 0, 0),
            end: new Date(day.year(), day.month(), day.date(), 14, 0, 0),
            type: "lunch",
          });
        }

        setEvents([...resData, ...lunchEvents]);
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

  // get calendar title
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

  // Custom event component with tooltip
  const EventWithTooltip = ({ event }) => {
    const start = moment(event.start).format("hh:mm A");
    const end = moment(event.end).format("hh:mm A");
    const tooltip = (
      <Box>
        <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
          {event.type === "lunch" ? "Lunch Break" : "Class Period"}
        </Typography>
        <Typography variant="body2">{event.title}</Typography>
        <Typography variant="caption" sx={{ display: "block", mt: 0.5 }}>
          {start} - {end}
        </Typography>
      </Box>
    );
    return (
      <Tooltip arrow title={tooltip} placement="top">
        <span>{event.title}</span>
      </Tooltip>
    );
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
              {cls.class_standard?.standard} ({cls.class_section})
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
        tooltipAccessor={() => ""}
        eventPropGetter={(event) => {
          if (event.type === "lunch") {
            return {
              style: {
                backgroundColor: "#ffe0b2",
                color: "black",
                fontWeight: "bold",
              },
            };
          }
          return {};
        }}
        components={{
          event: EventWithTooltip,
        }}
      />
    </>
  );
}
