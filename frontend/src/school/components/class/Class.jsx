import React, { useEffect, useState } from "react";
import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";
import { useFormik } from "formik";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import { classSchema } from "../../../yupSchema/classSchema";
import axios from "axios";
import { baseApi } from "../../../environment";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import MessageSnackbar from "../../../basc utility components/snackbar/MessageSnackbar";
import Paper from "@mui/material/Paper";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";

export default function Class() {
  const [classes, setClasses] = useState([]);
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
    Formik.setFieldValue("class_text", "");
    Formik.setFieldValue("class_num", "");
  };

  const handleDelete = (id) => {
    axios
      .delete(`${baseApi}/class/delete/${id}`)
      .then((resp) => {
        console.log(resp);
        setMessage(resp.data.message);
        setMessageType("success");
      })
      .catch((e) => {
        console.log(e);
        setMessage(e.response?.data?.message || "Error deleting class");
        setMessageType("error");
      });
  };
  const handleEdit = (id, class_text, class_num) => {
    console.log(id);
    setEdit(true);
    setEditId(id);
    Formik.setFieldValue("class_text", class_text);
    Formik.setFieldValue("class_num", class_num);
  };
  const Formik = useFormik({
    initialValues: {
      class_text: "",
      class_num: "",
    },
    validationSchema: classSchema,
    onSubmit: (values) => {
      console.log(values);
      if (edit) {
        axios
          .patch(`${baseApi}/class/update/${editId}`, { ...values })
          .then((resp) => {
            setMessage(resp.data.message);
            setMessageType("success");
            // cancelEdit();
          })
          .catch((e) => {
            console.log("Error in updated class", e.response?.data?.message);
            setMessage(e.response?.data?.message || "Error updating class");
            setMessageType("error");
          });

        Formik.resetForm();
      } else {
        axios
          .post(`${baseApi}/class/create`, { ...values })
          .then((resp) => {
            console.log("Class added successfully", resp);
            setMessage(resp.data.message);
            setMessageType("success");
          })
          .catch((e) => {
            console.log("Error in added class", e.response?.data?.message);
            setMessage(e.response?.data?.message || "Error adding class");
            setMessageType("error");
          });

        Formik.resetForm();
      }
    },
  });

  const [standards, setStandards] = useState([]);

  const fetchStandard = () => {
    axios
      .get(`${baseApi}/standard/all`)
      .then((resp) => {
        console.log(resp);
        setStandards(resp.data.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const fetchAllClasses = () => {
    axios
      .get(`${baseApi}/class/all`)
      .then((resp) => {
        // console.log(resp);
        setClasses(resp.data.data);
      })
      .catch((e) => {
        console.log(e);
      });
  };
  useEffect(() => {
    fetchStandard();
  }, []);
  useEffect(() => {
    fetchAllClasses();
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
      <Paper>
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
              Edit Class
            </Typography>
          ) : (
            <Typography
              variant="h4"
              sx={{ textAlign: "center", margin: "20px", fontWeight: "700%" }}
            >
              Add New Class
            </Typography>
          )}

          <FormControl sx={{ mt: "10px" }}>
            <InputLabel id="demo-simple-select-label">
              Select Standard
            </InputLabel>
            <Select
              label="Select Standard"
              onChange={(e) => {
                Formik.setFieldValue("class_text", e.target.value);
              }}
              value={Formik.values.class_text}
            >
              <MenuItem value="">Select class</MenuItem>
              {standards &&
                standards.map((x) => {
                  return (
                    <MenuItem key={x.id} value={x.standard}>
                      {x.standard}
                    </MenuItem>
                  );
                })}
            </Select>
          </FormControl>
          {Formik.errors.class_text && Formik.touched.class_text ? (
            <p style={{ color: "red", textTransform: "capitalize" }}>
              {Formik.errors.class_text}
            </p>
          ) : null}

          <TextField
            name="class_num"
            label="Section"
            onChange={Formik.handleChange}
            value={Formik.values.class_num.toLocaleUpperCase()}
            onBlur={Formik.handleBlur}
          />
          {Formik.errors.class_num && Formik.touched.class_num ? (
            <p style={{ color: "red", textTransform: "capitalize" }}>
              {Formik.errors.class_num}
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
      </Paper>
      <Box
        component={"div"}
        sx={{ display: "flex", flexDirection: "row", flexWrap: "wrap" }}
      >
        {classes &&
          classes.map((x) => {
            return (
              <Paper key={x._id} sx={{ m: 2, p: 2 }}>
                <Box component={"div"}>
                  <Typography variant="h4">
                    Class: {x.class_text} [{x.class_num}]
                  </Typography>
                </Box>
                <Box>
                  <Button
                    onClick={() => handleEdit(x._id, x.class_text, x.class_num)}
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
