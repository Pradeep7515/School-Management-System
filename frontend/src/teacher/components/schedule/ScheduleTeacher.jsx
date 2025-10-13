import { Calendar, momentLocalizer } from "react-big-calendar";
import "react-big-calendar/lib/css/react-big-calendar.css";
import moment from "moment";
import { useState, useEffect } from "react";
import FormControl from "@mui/material/FormControl";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import axios from "axios";
import { baseApi } from "../../../environment";
import Typography from "@mui/material/Typography";
import MessageSnackbar from "../../../basc utility components/snackbar/MessageSnackbar";

const localizer = momentLocalizer(moment);

export default function ScheduleTeacher() {
  const [view, setView] = useState("week");
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState("");
  const [date, setDate] = useState(new Date());
  const [events, setEvents] = useState([]);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");

  // ✅ Snackbar close handler
  const handleMessageClose = () => setMessage("");

  // Fetch class list
  const fetchClasses = async () => {
    try {
      const resp = await axios.get(`${baseApi}/class/all`);
      setClasses(resp.data.data);
      setSelectedClass(resp.data.data[0]?._id || "");
    } catch (error) {
      console.log(error);
      setMessage("Error fetching classes");
      setMessageType("error");
    }
  };

  useEffect(() => {
    fetchClasses();
  }, []);

  // Fetch schedules
  useEffect(() => {
    if (!selectedClass) return;

    const user = JSON.parse(localStorage.getItem("user"));
    const teacherId = user?.id;

    axios
      .get(`${baseApi}/schedule/fetch-with-class/${selectedClass}`)
      .then((resp) => {
        const resData = resp.data.data
          .filter((x) => x.teacher?._id === teacherId) // ✅ show only logged-in teacher
          .map((x) => ({
            id: x._id,
            title: `Subject: ${x.subject.subject_name}, Teacher: ${x.teacher.name}`,
            start: new Date(x.startTime),
            end: new Date(x.endTime),
          }));
        // 👉 Add static Lunch Break events for this week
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

        // 👉 Merge schedules + lunch
        setEvents([...resData, ...lunchEvents]);
      })
      .catch((error) => {
        console.log("Error fetching schedules:", error);
        setMessage("Failed to fetch schedules");
        setMessageType("error");
      });
  }, [selectedClass, date]);

  return (
    <>
      {message && (
        <MessageSnackbar
          message={message}
          messageType={messageType}
          handleClose={handleMessageClose}
        />
      )}

      <h1>Schedule</h1>

      {/* Class dropdown */}
      <FormControl sx={{ width: "180px", ml: "10px" }}>
        <Typography>Class</Typography>
        <Select
          value={selectedClass}
          onChange={(e) => setSelectedClass(e.target.value)}
        >
          {classes.map((x) => (
            <MenuItem key={x._id} value={x._id}>
              {x.class_standard?.standard} ({x.class_section})
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      <div>
        {/* Controls */}

        {/* Calendar */}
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
          defaultDate={new Date()}
          showMultiDayTimes
          style={{ height: "100vh", width: "100%" }}
          eventPropGetter={(event) => {
            if (event.type === "lunch") {
              return {
                style: {
                  backgroundColor: "#ffe0b2", // light orange
                  color: "black",
                  fontWeight: "bold",
                },
              };
            }
            return {};
          }}
        />
      </div>
    </>
  );
}
