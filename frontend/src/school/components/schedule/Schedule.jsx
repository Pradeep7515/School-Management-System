import { Calendar, momentLocalizer, Views } from "react-big-calendar";
import "react-big-calendar/lib/css/react-big-calendar.css";
import moment from "moment";
import { useState } from "react";
import ScheduleEvent from "./ScheduleEvent";

const localizer = momentLocalizer(moment);

export default function Schedule() {
  const [newPeriod, setNewPeriod] = useState(false);
  const date = new Date();

  const myEventsList = [
    {
      id: 1,
      title: "Subject:History, Teacher:Hamid",
      start: new Date(date.setHours(11, 30)),
      end: new Date(date.setHours(12, 30)),
    },
  ];

  return (
    <>
      <h1>Schedule</h1>
      <button onClick={() => setNewPeriod(true)}>Add New Period</button>
      {newPeriod && <ScheduleEvent />}
      <div style={{ height: "90vh", width: "100%" }}>
        <Calendar
          localizer={localizer}
          events={myEventsList}
          defaultView={Views.WEEK}
          views={{ month: true, week: true, day: true, agenda: true }} // 👈 FIX
          startAccessor="start"
          endAccessor="end"
          style={{ height: "90vh", width: "100%" }}
        />
      </div>
    </>
  );
}
