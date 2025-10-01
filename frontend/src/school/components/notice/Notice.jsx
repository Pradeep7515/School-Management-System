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

export default function Notice() {
  const [notices, setNotices] = useState([]);
  const [edit, setEdit] = useState(false);
  const [editId, setEditId] = useState(null);
  const [message, setMessage] = React.useState("");
  const [messageType, setMessageType] = React.useState("success");
  const handleMessageClose = () => {
    setMessage("");
  };

  const cancelEdit = () => {
    setEdit(false);
    setEditId(null);
    Formik.resetForm();
  };

  const handleDelete = (id) => {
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
  };
  const handleEdit = (id, title, message, audience) => {
    console.log(id);
    setEdit(true);
    setEditId(id);
    Formik.setFieldValue("title", title);
    Formik.setFieldValue("message", message);
    Formik.setFieldValue("audience", audience);
  };
  const Formik = useFormik({
    initialValues: {
      title: "",
      message: "",
      audience: "",
    },
    validationSchema: noticeSchema,
    onSubmit: (values) => {
      console.log(values);
      if (edit) {
        axios
          .patch(`${baseApi}/notice/update/${editId}`, { ...values })
          .then((resp) => {
            setMessage(resp.data.message);
            setMessageType("success");
            // cancelEdit();
          })
          .catch((e) => {
            console.log("Error in updated Notice", e.response?.data?.message);
            setMessage(e.response?.data?.message || "Error updating Notice");
            setMessageType("error");
          });

        Formik.resetForm();
      } else {
        axios
          .post(`${baseApi}/notice/create`, { ...values })
          .then((resp) => {
            console.log("Notice added successfully", resp);
            setMessage(resp.data.data);
            setMessageType("success");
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
  const fetchAllNotices = () => {
    axios
      .get(`${baseApi}/notice/all`, {
        params: {
          audience: "all",
        },
      })
      .then((resp) => {
        // console.log(resp);
        setNotices(resp.data.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };
  useEffect(() => {
    fetchAllNotices();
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
      <h1>Notice</h1>
      <Box
        component="form"
        sx={{
          "& > :not(style)": { m: 1 },
          display: "flex",
          flexDirection: "column",
          width: "50vw",
          minHeight: "230px",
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
        <FormControl fullWidth sx={{ mt: "10px" }}>
          <InputLabel id="demo-simple-select-label">Subject</InputLabel>
          <Select
            name="audience"
            onChange={Formik.handleChange}
            onBlur={Formik.handleBlur}
            label="Audience"
            variant="filled"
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
      <Box
        component={"div"}
        sx={{ display: "flex", flexDirection: "row", flexWrap: "wrap" }}
      >
        {notices &&
          notices.map((x) => {
            return (
              <Paper key={x._id} sx={{ m: 2, p: 2, width: "100vw" }}>
                <Box component={"div"}>
                  <Typography variant="h4">
                    <b>Title:</b> {x.title}
                  </Typography>
                  <Typography variant="h4">
                    <b>Message:</b>
                    {x.message}
                  </Typography>
                  <Typography variant="h4">
                    <b>Audience:</b> {x.audience}
                  </Typography>
                </Box>
                <Box>
                  <Button
                    onClick={() => {
                      handleEdit(x._id, x.title, x.message, x.audience);
                    }}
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
              </Paper>
            );
          })}
      </Box>
    </>
  );
}
