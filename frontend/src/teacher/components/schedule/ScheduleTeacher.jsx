import { Calendar, momentLocalizer } from "react-big-calendar";
import "react-big-calendar/lib/css/react-big-calendar.css";
import moment from "moment";
import { useState } from "react";
import FormControl from "@mui/material/FormControl";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import React from "react";
import axios from "axios";
import { baseApi } from "../../../environment";
import Typography from "@mui/material/Typography";
import MessageSnackbar from "../../../basc utility components/snackbar/MessageSnackbar";
import { useEffect } from "react";

const localizer = momentLocalizer(moment);

export default function ScheduleTeacher() {
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState("");
  const date = new Date();

  const myEventsList = [
    {
      id: 1,
      title: "Subject:History, Teacher:Hamid",
      start: new Date(date.setHours(11, 30)),
      end: new Date(date.setHours(12, 30)),
    },
  ];
  const [events, setEvents] = useState(myEventsList);

  // fetch class data
  const fetchClasses = async () => {
    try {
      const resp = await axios.get(`${baseApi}/class/all`).then((resp) => {
        setClasses(resp.data.data);
        setSelectedClass(resp.data.data[0]._id || "");
      });
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchClasses();
  }, []);

  useEffect(() => {
    axios
      .get(`${baseApi}/schedule/fetch-with-class/${selectedClass}`)
      .then((resp) => {
        // console.log(resp.data.data);
        const resData = resp.data.data.map((x) => {
          return {
            id: x._id,
            title: `Subject:${x.subject.subject_name}, Teacher:${x.teacher.name}`,
            start: new Date(x.startTime),
            end: new Date(x.endTime),
          };
        });
        setEvents(resData);
      })
      .catch((error) => {
        console.log(error);
      });
  }, [selectedClass]);

  return (
    <>
      <h1>Schedule</h1>

      <FormControl sx={{ width: "180px", ml: "10px" }}>
        <Typography>Class</Typography>
        <Select
          value={selectedClass}
          onChange={(e) => {
            setSelectedClass(e.target.value);
          }}
        >
          {classes &&
            classes.map((x) => {
              return (
                <MenuItem key={x._id} value={x._id}>
                  {x.class_text}
                  {/* ({x.class_num}) */}
                </MenuItem>
              );
            })}
        </Select>
      </FormControl>

      <div>
        <Calendar
          localizer={localizer}
          events={events}
          defaultView="week"
          views={["day", "week", "month", "agenda"]}
          step={30}
          timeslots={1}
          min={new Date(1970, 1, 1, 10, 0, 0)}
          startAccessor="start"
          endAccessor="end"
          max={new Date(1970, 1, 1, 17, 0, 0)}
          defaultDate={new Date()}
          showMultiDayTimes
          style={{ height: "100vh", width: "100%" }}
        />
      </div>
    </>
  );
}
