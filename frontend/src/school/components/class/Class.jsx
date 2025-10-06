import React, { useEffect, useState } from "react";
import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";
import { useFormik } from "formik";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import { classSchema } from "../../../yupSchema/classSchema";
import axios from "axios";
import { baseApi } from "../../../environment";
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
  };

  const handleDelete = (id) => {
    axios
      .delete(`${baseApi}/class/delete/${id}`)
      .then((resp) => {
        // console.log(resp);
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
    // console.log(id);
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
      // console.log(values);
      if (edit) {
        axios
          .patch(`${baseApi}/class/update/${editId}`, { ...values })
          .then((resp) => {
            setMessage(resp.data.message);
            setMessageType("success");
            cancelEdit();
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
            // console.log("Class added successfully", resp);
            setMessage(resp.data.message);
            setMessageType("success");
            cancelEdit();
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

  const groupedClasses = classes.reduce((acc, cls) => {
    if (!acc[cls.class_text]) acc[cls.class_text] = [];
    acc[cls.class_text].push(cls);
    return acc;
  }, {});
  const [standards, setStandards] = useState([]);

  const fetchStandard = () => {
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
      <Box sx={{ mt: 4 }}>
        {Object.keys(groupedClasses).map((classText) => (
          <Paper
            key={classText}
            sx={{
              m: 2,
              p: 2,
              borderRadius: 3,
              boxShadow: 3,
              transition: "transform 0.3s, box-shadow 0.3s",
              "&:hover": {
                transform: "translateY(-3px)",
                boxShadow: 6,
              },
            }}
          >
            <Typography variant="h5" sx={{ fontWeight: 700, mb: 1 }}>
              {classText.charAt(0).toUpperCase() + classText.slice(1)}
            </Typography>
            <Box
              sx={{ ml: 2, display: "flex", flexDirection: "column", gap: 1 }}
            >
              {groupedClasses[classText].map((cls) => (
                <Box
                  key={cls._id}
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 1,
                    p: 1,
                    borderRadius: 2,
                    "&:hover": {
                      backgroundColor: "#f0f8ff12", //#e4e8ec
                    },
                  }}
                >
                  <Typography sx={{ fontSize: "1rem", fontWeight: 500 }}>
                    -{" "}
                    {cls.class_text.charAt(0).toUpperCase() +
                      cls.class_text.slice(1)}{" "}
                    [{cls.class_num}]
                  </Typography>
                  <Box sx={{ display: "flex", gap: 1 }}>
                    <Button
                      variant="outlined"
                      size="small"
                      onClick={() =>
                        handleEdit(cls._id, cls.class_text, cls.class_num)
                      }
                    >
                      Edit
                    </Button>
                    <Button
                      variant="outlined"
                      color="error"
                      size="small"
                      onClick={() => handleDelete(cls._id)}
                    >
                      Delete
                    </Button>
                  </Box>
                </Box>
              ))}
            </Box>
          </Paper>
        ))}
      </Box>
    </>
  );
}
