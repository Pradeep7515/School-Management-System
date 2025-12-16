import * as React from "react";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Paper from "@mui/material/Paper";
import axios from "axios";
import { baseApi } from "../../../environment";
import { useState, useEffect } from "react";
import { Link, TablePagination, Typography } from "@mui/material";

export default function AssignmentStudent() {
  const [assignments, setAssignments] = useState([]);
  const [selectedClass, setSelectedClass] = useState("");
  const [page, setPage] = React.useState(0);
  const [rowsPerPage, setRowsPerPage] = React.useState(5);

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0); // reset to first page when rows per page changes
  };

  const fetchClasses = async () => {
    try {
      const response = await axios.get(`${baseApi}/class/all`);
      setSelectedClass(response.data.data[0]._id);
      // console.log("Classes Data", response.data.data);
    } catch (error) {
      console.log(error);
    }
  };

  const fetchAssignments = async () => {
    try {
      const response = await axios.get(`${baseApi}/assignment/fetch-student`, {
        params: { classId: selectedClass?._id || selectedClass },
      });
      //   console.log("Assignments Data", response.data.assignments);
      setAssignments(response.data.assignments);
      // console.log("Assignments Data", response.data.assignments);
    } catch (error) {
      console.log("ERROR-> Seveing Fetch Assignments", error);
    }
  };

  const converDate = (dateData) => {
    const date = new Date(dateData);
    return (
      date.getDate() + "-" + (+date.getMonth() + 1) + "-" + date.getFullYear()
    );
  };

  const downloadFile = async (filename) => {
    try {
      const token = localStorage.getItem("token");
      const resp = await axios.get(
        `${baseApi}/assignment/download/${filename}`,
        {
          responseType: "blob",
          withCredentials: true,
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        }
      );
      const url = window.URL.createObjectURL(new Blob([resp.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Download failed", err);
      setMessage("Download failed: Unauthorized or server error");
      setMessageType("error");
    }
  };

  useEffect(() => {
    fetchClasses();
    fetchAssignments();
  }, [selectedClass]);
  return (
    <>
      <Typography variant="h5" sx={{ mt: 2, mb: 2, textAlign: "center" }}>
        Assignments Details
      </Typography>
      <TableContainer component={Paper}>
        <Table sx={{ minWidth: 650 }} aria-label="simple table">
          <TableHead>
            <TableRow>
              <TableCell align="left">Title</TableCell>
              <TableCell align="center">Description</TableCell>
              <TableCell align="center">Subject</TableCell>
              <TableCell align="center">Due Date</TableCell>
              <TableCell align="center">File</TableCell>
              <TableCell align="right">Status</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {assignments.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} align="center">
                  No assignments found
                </TableCell>
              </TableRow>
            )}
            {assignments
              .slice(page * rowsPerPage, (page + 1) * rowsPerPage)
              .map((assignment, index) => (
                <TableRow
                  key={assignment._id || index}
                  sx={{ "&:last-child td, &:last-child th": { border: 0 } }}
                >
                  <TableCell align="left" component="th" scope="row">
                    {assignment.title}
                  </TableCell>
                  <TableCell align="center">{assignment.description}</TableCell>
                  <TableCell align="center">
                    {assignment.subjectName} ({assignment.subjectCode})
                  </TableCell>
                  <TableCell align="center">
                    {converDate(assignment.dueDate)}
                  </TableCell>
                  <TableCell align="center">
                    {assignment.assignment_images &&
                    assignment.assignment_images.length > 0 ? (
                      assignment.assignment_images.map((img, i) => (
                        <React.Fragment key={i}>
                          <Link
                            href="#"
                            onClick={(e) => {
                              e.preventDefault();
                              downloadFile(img);
                            }}
                          >
                            {img}
                          </Link>
                          <br />
                        </React.Fragment>
                      ))
                    ) : (
                      <span>No files</span>
                    )}
                  </TableCell>
                  <TableCell align="right">
                    {assignment.status === "Pending" ? (
                      <span style={{ color: "red" }}>Pending</span>
                    ) : (
                      <span style={{ color: "green" }}>Completed</span>
                    )}
                  </TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>
        {/* ✅ Pagination Controller */}
        <TablePagination
          rowsPerPageOptions={[2, 5, 10, 25]}
          component="div"
          count={assignments.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </TableContainer>
    </>
  );
}
