import React, { useEffect, useState } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import axios from "axios";
import Paper from "@mui/material/Paper";
import { baseApi } from "../../../environment";
// 6:23:30
export default function NoticeStudent() {
  const [notices, setNotices] = useState([]);

  const fetchAllNotices = () => {
    axios
      .get(`${baseApi}/notice/all`, {
        params: {
          audience: "student",
        },
      })
      .then((resp) => {
        console.log(resp.data.data);
        setNotices(resp.data.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };
  useEffect(() => {
    fetchAllNotices();
  }, []);
  return (
    <>
      <h1>Notice</h1>

      <Box
        component={"div"}
        sx={{ display: "flex", flexDirection: "row", flexWrap: "wrap" }}
      >
        {notices &&
          notices.map((x) => {
            return (
              <Paper key={x._id} sx={{ m: 2, p: 2 }}>
                <Box component={"div"}>
                  <Typography variant="h6">
                    <b>Title:</b> {x.title}
                  </Typography>
                  <Typography variant="h6">
                    <b>Message:</b>
                    {x.message}
                  </Typography>
                  <Typography variant="h6">
                    <b>Audience:</b> {x.audience}
                  </Typography>
                </Box>
              </Paper>
            );
          })}
      </Box>
    </>
  );
}
