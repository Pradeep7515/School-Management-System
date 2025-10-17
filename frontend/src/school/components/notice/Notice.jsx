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
import { noticeSchema } from "../../../yupSchema/noticeSchema";
import MenuItem from "@mui/material/MenuItem";
import FormControl from "@mui/material/FormControl";
import Select from "@mui/material/Select";
import InputLabel from "@mui/material/InputLabel";
import {
  TableContainer,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TablePagination,
} from "@mui/material";

export default function Notice() {
  const [notices, setNotices] = useState([]);
  const [edit, setEdit] = useState(false);
  const [editId, setEditId] = useState(null);
  const [message, setMessage] = React.useState("");
  const [messageType, setMessageType] = React.useState("success");
  const handleMessageClose = () => {
    setMessage("");
  };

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
  };

  const handleDelete = (id) => {
    if (confirm("Are you sure you want to delete this notice?")) {
      axios
        .delete(`${baseApi}/notice/delete/${id}`)
        .then((resp) => {
          console.log(resp);
          setMessage(resp.data.message);
          setMessageType("success");
        })
        .catch((e) => {
          console.log(e);
          setMessage(e.response?.data?.message || "Error deleting Notice");
          setMessageType("error");
        });
    }
  };
  const handleEdit = (id, title, message, audience, standard) => {
    console.log(id);
    setEdit(true);
    setEditId(id);
    Formik.setFieldValue("title", title);
    Formik.setFieldValue("message", message);
    Formik.setFieldValue("audience", audience);
    Formik.setFieldValue("standard", standard || "");
  };
  const Formik = useFormik({
    initialValues: {
      title: "",
      message: "",
      audience: "",
      standard: "",
    },
    validationSchema: noticeSchema,
    onSubmit: (values) => {
      console.log("Form values before processing:", values);

      // Remove empty standard field or set to null
      const processedValues = { ...values };
      if (
        processedValues.standard === "" ||
        processedValues.standard === "All"
      ) {
        processedValues.standard = null;
      }

      if (edit) {
        axios
          .patch(`${baseApi}/notice/update/${editId}`, processedValues)
          .then((resp) => {
            setMessage(resp.data.message);
            setMessageType("success");
            cancelEdit();
          })
          .catch((e) => {
            console.log("Error in updated Notice", e.response?.data?.message);
            setMessage(e.response?.data?.message || "Error updating Notice");
            setMessageType("error");
          });

        Formik.resetForm();
      } else {
        axios
          .post(`${baseApi}/notice/create`, processedValues)
          .then((resp) => {
            console.log("Notice added successfully", resp);
            setMessage(resp.data.message);
            setMessageType("success");
            cancelEdit();
          })
          .catch((e) => {
            console.log("Error in added Notice", e.response?.data?.message);
            setMessage(e.response?.data?.message || "Error adding Notice");
            setMessageType("error");
          });

        Formik.resetForm();
      }
    },
  });

  const [standards, setStandards] = useState([]);

  const fetchAllStandards = () => {
    axios
      .get(`${baseApi}/standard/all`)
      .then((resp) => {
        // console.log(resp);
        setStandards(resp.data.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const fetchAllNotices = () => {
    axios
      .get(`${baseApi}/notice/all`, {
        params: {
          audience: "all",
        },
      })
      .then((resp) => {
        console.log(resp);
        setNotices(resp.data.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };
  useEffect(() => {
    fetchAllNotices();
  }, [message]);
  useEffect(() => {
    fetchAllStandards();
  }, []);
  return (
    <>
      {message && (
        <MessageSnackbar
          message={message}
          messageType={messageType}
          handleClose={handleMessageClose}
        />
      )}
      <h1>Notice</h1>
      <Paper>
        <Box
          component="form"
          sx={{
            "& > :not(style)": { m: 1 },
            display: "flex",
            flexDirection: "column",
            width: "50vw",
            margin: "auto",
          }}
          onSubmit={Formik.handleSubmit}
        >
          {edit ? (
            <Typography
              variant="h4"
              sx={{ textAlign: "center", margin: "20px", fontWeight: "700%" }}
            >
              Edit Notice
            </Typography>
          ) : (
            <Typography
              variant="h4"
              sx={{ textAlign: "center", margin: "20px", fontWeight: "700%" }}
            >
              Add New Notice
            </Typography>
          )}

          <TextField
            name="title"
            label="Title"
            onChange={Formik.handleChange}
            value={Formik.values.title}
            onBlur={Formik.handleBlur}
          />
          {Formik.errors.title && Formik.touched.title ? (
            <p style={{ color: "red", textTransform: "capitalize" }}>
              {Formik.errors.title}
            </p>
          ) : null}

          <TextField
            multiline
            rows={4}
            name="message"
            label="Message"
            onChange={Formik.handleChange}
            value={Formik.values.message}
            onBlur={Formik.handleBlur}
          />
          {Formik.errors.message && Formik.touched.message ? (
            <p style={{ color: "red", textTransform: "capitalize" }}>
              {Formik.errors.message}
            </p>
          ) : null}
          <FormControl sx={{ mt: "10px" }}>
            <InputLabel id="demo-simple-select-label">Subject</InputLabel>
            <Select
              name="audience"
              onChange={Formik.handleChange}
              onBlur={Formik.handleBlur}
              label="Audience"
              fullWidth
              value={Formik.values.audience || ""}
            >
              <MenuItem value="">Select audience</MenuItem>
              {/* <MenuItem value="All">All</MenuItem> */}
              <MenuItem value="student">Students</MenuItem>
              <MenuItem value="teacher">Teachers</MenuItem>
              <MenuItem value="parent">Parents</MenuItem>
            </Select>
          </FormControl>

          {Formik.values.audience === "student" && (
            <FormControl fullWidth sx={{ mt: "10px" }}>
              <InputLabel id="demo-simple-select-label">Standard</InputLabel>
              <Select
                name="standard"
                onChange={Formik.handleChange}
                onBlur={Formik.handleBlur}
                label="Standard"
                fullWidth
                value={Formik.values.standard || ""}
              >
                <MenuItem value="">Select Standard</MenuItem>
                <MenuItem value="All">All</MenuItem>
                {standards.map((x) => {
                  return (
                    <MenuItem key={x._id} value={x._id}>
                      {x.standard}{" "}
                    </MenuItem>
                  );
                })}
              </Select>
            </FormControl>
          )}

          <Button
            sx={{ width: "100%", mb: 2 }}
            variant="contained"
            type="submit"
          >
            Submit
          </Button>

          {edit && (
            <Button
              onClick={cancelEdit}
              sx={{ width: "100%", mb: 2 }}
              variant="outlined"
              type="button"
            >
              Cancel
            </Button>
          )}
        </Box>
      </Paper>
      <Box
        component={"div"}
        sx={{ display: "flex", flexDirection: "row", flexWrap: "wrap" }}
      >
        <TableContainer component={Paper} sx={{ mt: 4 }}>
          <Table sx={{ minWidth: 650 }} aria-label="subjects table">
            <TableHead>
              <TableRow>
                <TableCell align="left">No</TableCell>
                <TableCell align="center">Title</TableCell>
                <TableCell align="center">Message</TableCell>
                <TableCell align="center">Audience</TableCell>
                <TableCell align="right">Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {notices
                .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                .map((x) => (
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
                    <TableCell align="center">{x.message}</TableCell>
                    <TableCell align="center">{x.audience}</TableCell>

                    <TableCell align="right">
                      <Box>
                        <Button
                          onClick={() => {
                            handleEdit(
                              x._id,
                              x.title,
                              x.message,
                              x.audience,
                              x.standard?._id
                            );
                          }}
                        >
                          Edit
                        </Button>
                        <Button
                          onClick={() => handleDelete(x._id)}
                          sx={{ color: "red" }}
                        >
                          Delete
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
            count={notices.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
          />
        </TableContainer>
      </Box>
    </>
  );
}
