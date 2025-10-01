import React, { useEffect, useState } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import axios from "axios";
import Paper from "@mui/material/Paper";
import { baseApi } from "../../../environment";
// 6:23:30
export default function ShowMeetings() {
  const [meetings, setMeetings] = useState([]);

  const fetchAllMeetings = () => {
    axios
      .get(`${baseApi}/meeting/meeting`)
      .then((resp) => {
        console.log(resp.data.data);
        setMeetings(resp.data.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };
  useEffect(() => {
    fetchAllMeetings();
  }, []);
  return (
    <>
      <h1>Meetings</h1>

      <Box
        component={"div"}
        sx={{ display: "flex", flexDirection: "row", flexWrap: "wrap" }}
      >
        {meetings &&
          meetings.map((meeting) => {
            return (
              <Paper key={meeting._id} sx={{ m: 2, p: 2 }}>
                <Box component={"div"}>
                  <Typography>
                    <b>Date:</b> {new Date(meeting.date).toLocaleDateString()}
                  </Typography>
                  <Typography>
                    <b>Start:</b>{" "}
                    {new Date(meeting.start_time).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </Typography>
                  <Typography>
                    <b>End:</b>{" "}
                    {new Date(meeting.end_time).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </Typography>
                  <Typography>
                    <b>
                      {meeting.meeting_mode === "Offline"
                        ? "Room Number:"
                        : "Zoom Link:"}
                    </b>{" "}
                    {meeting.location}
                  </Typography>

                  <Typography>
                    <b>Agenda:</b> {meeting.agenda}
                  </Typography>
                  <Typography>
                    <b>Notes:</b> {meeting.notes}
                  </Typography>
                </Box>
              </Paper>
            );
          })}
      </Box>
    </>
  );
}
