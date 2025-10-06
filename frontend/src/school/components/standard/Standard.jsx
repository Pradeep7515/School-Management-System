import React, { useEffect, useState } from "react";
import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";
import { useFormik } from "formik";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import { standardSchema } from "../../../yupSchema/standardSchema";
import axios from "axios";
import { baseApi } from "../../../environment";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import MessageSnackbar from "../../../basc utility components/snackbar/MessageSnackbar";
import Paper from "@mui/material/Paper";
import Grid from "@mui/material/Grid";

export default function Standard() {
  const [standards, setStandards] = useState([]);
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
    Formik.setFieldValue("standard", "");
    Formik.setFieldValue("total_fees", "");
  };

  const handleDelete = (id) => {
    axios
      .delete(`${baseApi}/standard/delete/${id}`)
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
  const handleEdit = (id, standard, total_fees) => {
    console.log(id);
    setEdit(true);
    setEditId(id);
    Formik.setFieldValue("standard", standard);
    Formik.setFieldValue("total_fees", total_fees);
  };
  const Formik = useFormik({
    initialValues: {
      standard: "",
      total_fees: "",
    },
    validationSchema: standardSchema,
    onSubmit: (values) => {
      console.log(values);
      if (edit) {
        axios
          .patch(`${baseApi}/standard/update/${editId}`, { ...values })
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
          .post(`${baseApi}/standard/create`, { ...values })
          .then((resp) => {
            console.log("Standard added successfully", resp);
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
  const fetchAllStandards = async () => {
    try {
      console.log("Fetching all standards");
      const resp = await axios.get(`${baseApi}/standard/all`);
      console.log(resp);
      setStandards(resp.data.data);
    } catch (error) {
      console.log(error);
    }
  };
  useEffect(() => {
    fetchAllStandards();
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
              Edit Standard
            </Typography>
          ) : (
            <Typography
              variant="h4"
              sx={{ textAlign: "center", margin: "20px", fontWeight: "700%" }}
            >
              Add New Standard
            </Typography>
          )}

          <TextField
            name="standard"
            label="Standard"
            onChange={Formik.handleChange}
            value={Formik.values.standard}
            onBlur={Formik.handleBlur}
          />
          {Formik.errors.standard && Formik.touched.standard ? (
            <p style={{ color: "red", textTransform: "capitalize" }}>
              {Formik.errors.standard}
            </p>
          ) : null}

          <TextField
            name="total_fees"
            label="Total Fees"
            onChange={Formik.handleChange}
            value={Formik.values.total_fees}
            onBlur={Formik.handleBlur}
          />
          {Formik.errors.total_fees && Formik.touched.total_fees ? (
            <p style={{ color: "red", textTransform: "capitalize" }}>
              {Formik.errors.total_fees}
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
      <Box sx={{ flexGrow: 1, p: 2, backgroundColor: "", fullWidth: true }}>
        <Grid container spacing={2}>
          {standards &&
            standards.map((x) => (
              <Grid item xs={12} sm={6} md={4} key={x._id}>
                <Paper
                  sx={{
                    p: 3,
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    borderRadius: 3,
                    boxShadow: 3,
                    transition: "transform 0.3s, box-shadow 0.3s",
                    "&:hover": {
                      transform: "translateY(-5px)",
                      boxShadow: 6,
                    },
                  }}
                >
                  <Box>
                    <Typography
                      variant="h5"
                      gutterBottom
                      sx={{ fontWeight: 600 }}
                    >
                      Standard:{" "}
                      {x.standard.charAt(0).toUpperCase() + x.standard.slice(1)}
                    </Typography>
                    <Typography variant="body1">
                      Fees: {x.total_fees}
                    </Typography>
                  </Box>

                  <Box sx={{ mt: 3, display: "flex", gap: 1 }}>
                    <Button
                      variant="outlined"
                      color="primary"
                      onClick={() =>
                        handleEdit(x._id, x.standard, x.total_fees)
                      }
                      sx={{ flex: 1 }}
                    >
                      <EditIcon />
                    </Button>
                    <Button
                      variant="outlined"
                      color="error"
                      onClick={() => handleDelete(x._id)}
                      sx={{ flex: 1 }}
                    >
                      <DeleteIcon />
                    </Button>
                  </Box>
                </Paper>
              </Grid>
            ))}
        </Grid>
      </Box>
    </>
  );
}
