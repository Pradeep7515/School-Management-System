import React, { useEffect, useState } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import axios from "axios";
import Paper from "@mui/material/Paper";
import { baseApi } from "../../../environment";
import {
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";
export default function NoticeTeacher() {
  const [notices, setNotices] = useState([]);

  const fetchAllNotices = () => {
    axios
      .get(`${baseApi}/notice/all`, {
        params: {
          audience: "teacher",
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
      <TableContainer component={Paper} sx={{ mt: 4 }}>
        <Table sx={{ minWidth: 650 }} aria-label="subjects table">
          <TableHead>
            <TableRow>
              <TableCell align="left">No</TableCell>
              <TableCell align="center">Title</TableCell>
              <TableCell align="right">Message</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {notices.length === 0 ? (
              <TableRow>
                <TableCell colSpan={3} align="center">
                  No notices found
                </TableCell>
              </TableRow>
            ) : (
              notices.map((x) => (
                <TableRow
                  key={x._id}
                  sx={{ "&:last-child td, &:last-child th": { border: 0 } }}
                >
                  <TableCell align="left" component="th" scope="row">
                    {notices.indexOf(x) + 1}
                  </TableCell>
                  <TableCell align="center" component="th" scope="row">
                    {x.title}
                  </TableCell>
                  <TableCell align="right">{x.message}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </>
  );
}
