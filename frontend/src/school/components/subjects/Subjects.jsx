import React, { useEffect, useState } from "react";
import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";
import { useFormik } from "formik";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import axios from "axios";
import { baseApi } from "../../../environment";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import MessageSnackbar from "../../../basc utility components/snackbar/MessageSnackbar";
import Paper from "@mui/material/Paper";
import { subjectSchema } from "../../../yupSchema/subjectSchema.js";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import { TablePagination } from "@mui/material";

export default function Subjects() {
  const [subjects, setSubjects] = useState([]);
  const [edit, setEdit] = useState(false);
  const [editId, setEditId] = useState(null);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");

  const handleMessageClose = () => setMessage("");
  const [page, setPage] = React.useState(0);
  const [rowsPerPage, setRowsPerPage] = React.useState(5);

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0); // reset to first page when rows per page changes
  };

  const cancelEdit = () => {
    setEdit(false);
    setEditId(null);
    Formik.resetForm();
    Formik.setFieldValue("subject_name", "");
    Formik.setFieldValue("subject_codename", "");
  };

  const handleDelete = (id) => {
    axios
      .delete(`${baseApi}/subject/delete/${id}`)
      .then((resp) => {
        setMessage(resp.data.message);
        setMessageType("success");
      })
      .catch((e) => {
        setMessage(e.response?.data?.message || "Error deleting subject");
        setMessageType("error");
      });
  };

  const handleEdit = (id, subject_name, subject_codename) => {
    setEdit(true);
    setEditId(id);
    Formik.setFieldValue("subject_name", subject_name);
    Formik.setFieldValue("subject_codename", subject_codename);
  };

  const Formik = useFormik({
    initialValues: {
      subject_name: "",
      subject_codename: "",
    },
    validationSchema: subjectSchema,
    onSubmit: (values) => {
      if (edit) {
        axios
          .patch(`${baseApi}/subject/update/${editId}`, { ...values })
          .then((resp) => {
            setMessage(resp.data.message);
            setMessageType("success");
            cancelEdit();
          })
          .catch((e) => {
            setMessage(e.response?.data?.message || "Error updating subject");
            setMessageType("error");
          });
        Formik.resetForm();
      } else {
        axios
          .post(`${baseApi}/subject/create`, { ...values })
          .then((resp) => {
            setMessage(resp.data.message);
            setMessageType("success");
          })
          .catch((e) => {
            setMessage(e.response?.data?.message || "Error adding subject");
            setMessageType("error");
          });
        Formik.resetForm();
      }
    },
  });

  const fetchAllSubjects = () => {
    axios
      .get(`${baseApi}/subject/all`)
      .then((resp) => {
        setSubjects(resp.data.data);
      })
      .catch((e) => console.log(e));
  };

  useEffect(() => {
    fetchAllSubjects();
  }, [message]);

  return (
    <>
      {message && (
        <MessageSnackbar
          message={message}
          messageType={messageType}
          handleClose={handleMessageClose}
        />
      )}

      {/* Subject Form */}
      <Paper sx={{ mb: "20px" }}>
        <Box
          component="form"
          sx={{
            "& > :not(style)": { m: 1 },
            display: "flex",
            flexDirection: "column",
            width: "100%",
            minHeight: "230px",
            margin: "auto",
          }}
          onSubmit={Formik.handleSubmit}
        >
          <Typography
            variant="h4"
            sx={{ textAlign: "center", margin: "20px", fontWeight: 700 }}
          >
            {edit ? "Edit Subject" : "Add New Subject"}
          </Typography>

          <TextField
            name="subject_name"
            label="Subject Name"
            onChange={Formik.handleChange}
            value={Formik.values.subject_name}
            onBlur={Formik.handleBlur}
          />
          {Formik.errors.subject_name && Formik.touched.subject_name && (
            <p style={{ color: "red", textTransform: "capitalize" }}>
              {Formik.errors.subject_name}
            </p>
          )}

          <TextField
            name="subject_codename"
            label="Subject Codename"
            onChange={Formik.handleChange}
            value={Formik.values.subject_codename}
            onBlur={Formik.handleBlur}
          />
          {Formik.errors.subject_codename &&
            Formik.touched.subject_codename && (
              <p style={{ color: "red", textTransform: "capitalize" }}>
                {Formik.errors.subject_codename}
              </p>
            )}

          <Button sx={{ width: "120px" }} variant="contained" type="submit">
            Submit
          </Button>

          {edit && (
            <Button
              onClick={cancelEdit}
              sx={{ width: "120px" }}
              variant="outlined"
              type="button"
            >
              Cancel
            </Button>
          )}
        </Box>
      </Paper>
      {/* Subjects Table */}
      <TableContainer component={Paper} sx={{ mt: 4 }}>
        <Table sx={{ minWidth: 650 }} aria-label="subjects table">
          <TableHead>
            <TableRow>
              <TableCell align="left">No</TableCell>
              <TableCell align="center">Subject</TableCell>
              <TableCell align="center">Standard</TableCell>
              <TableCell align="right">Action</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {subjects
              .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
              .map((x) => (
                <TableRow
                  key={x._id}
                  sx={{ "&:last-child td, &:last-child th": { border: 0 } }}
                >
                  <TableCell align="left" component="th" scope="row">
                    {subjects.indexOf(x) + 1}
                  </TableCell>
                  <TableCell align="center" component="th" scope="row">
                    {x.subject_name} [{x.subject_codename}]
                  </TableCell>
                  <TableCell align="center">default</TableCell>
                  <TableCell align="right">
                    <Box>
                      <Button
                        onClick={() =>
                          handleEdit(x._id, x.subject_name, x.subject_codename)
                        }
                      >
                        <EditIcon />
                      </Button>
                      <Button
                        onClick={() => handleDelete(x._id)}
                        sx={{ color: "red" }}
                      >
                        <DeleteIcon />
                      </Button>
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>
        {/* ✅ Pagination Controller */}
        <TablePagination
          rowsPerPageOptions={[2, 5, 10, 25]}
          component="div"
          count={subjects.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </TableContainer>
    </>
  );
}
