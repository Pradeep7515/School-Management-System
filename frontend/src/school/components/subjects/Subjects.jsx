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

export default function Subjects() {
  const [subjects, setSubjects] = useState([]);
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
    Formik.setFieldValue("subject_name", "");
    Formik.setFieldValue("subject_codename", "");
  };

  const handleDelete = (id) => {
    axios
      .delete(`${baseApi}/subject/delete/${id}`)
      .then((resp) => {
        console.log(resp);
        setMessage(resp.data.message);
        setMessageType("success");
      })
      .catch((e) => {
        console.log(e);
        setMessage(e.response?.data?.message || "Error deleting subject");
        setMessageType("error");
      });
  };
  const handleEdit = (id, subject_name, subject_codename) => {
    console.log(id);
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
      console.log(values);
      if (edit) {
        axios
          .patch(`${baseApi}/subject/update/${editId}`, { ...values })
          .then((resp) => {
            setMessage(resp.data.message);
            setMessageType("success");
            // cancelEdit();
          })
          .catch((e) => {
            console.log("Error in updated subject", e.response?.data?.message);
            setMessage(e.response?.data?.message || "Error updating subject");
            setMessageType("error");
          });

        Formik.resetForm();
      } else {
        axios
          .post(`${baseApi}/subject/create`, { ...values })
          .then((resp) => {
            console.log("Subject added successfully", resp);
            setMessage(resp.data.message);
            setMessageType("success");
          })
          .catch((e) => {
            console.log("Error in added subject", e.response?.data?.message);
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
        // console.log(resp);
        setSubjects(resp.data.data);
      })
      .catch((e) => {
        console.log(e);
      });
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
      <Typography variant="h3" sx={{ textAlign: "center", fontWeight: "700" }}>
        Subjects
      </Typography>{" "}
      <Box
        component="form"
        sx={{
          "& > :not(style)": { m: 1 },
          display: "flex",
          flexDirection: "column",
          width: "100%",
          minHeight: "230px",
          margin: "auto",
          background: "#fff",
        }}
        onSubmit={Formik.handleSubmit}
      >
        {edit ? (
          <Typography
            variant="h4"
            sx={{ textAlign: "center", margin: "20px", fontWeight: "700%" }}
          >
            Edit Subject
          </Typography>
        ) : (
          <Typography
            variant="h4"
            sx={{ textAlign: "center", margin: "20px", fontWeight: "700%" }}
          >
            Add New Subject
          </Typography>
        )}

        <TextField
          name="subject_name"
          label="Subject Name"
          onChange={Formik.handleChange}
          value={Formik.values.subject_name}
          onBlur={Formik.handleBlur}
        />
        {Formik.errors.subject_name && Formik.touched.subject_name ? (
          <p style={{ color: "red", textTransform: "capitalize" }}>
            {Formik.errors.subject_name}
          </p>
        ) : null}

        <TextField
          name="subject_codename"
          label="Subject Codename"
          onChange={Formik.handleChange}
          value={Formik.values.subject_codename}
          onBlur={Formik.handleBlur}
        />
        {Formik.errors.subject_codename && Formik.touched.subject_codename ? (
          <p style={{ color: "red", textTransform: "capitalize" }}>
            {Formik.errors.subject_codename}
          </p>
        ) : null}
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
        {subjects &&
          subjects.map((x) => {
            return (
              <Paper key={x._id} sx={{ m: 2, p: 2 }}>
                <Box component={"div"}>
                  <Typography variant="h4">
                    Subject: {x.subject_name} [{x.subject_codename}]
                  </Typography>
                </Box>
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
              </Paper>
            );
          })}
      </Box>
    </>
  );
}
