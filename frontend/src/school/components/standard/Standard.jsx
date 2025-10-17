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
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TablePagination from "@mui/material/TablePagination";
import { CircularProgress } from "@mui/material";

export default function Standard() {
  const [standards, setStandards] = useState([]);
  const [loading, setLoading] = useState(false);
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
      setLoading(true);
      if (edit) {
        axios
          .patch(`${baseApi}/standard/update/${editId}`, { ...values })
          .then((resp) => {
            setMessage(resp.data.message);
            setMessageType("success");
            setLoading(false);
            // cancelEdit();
          })
          .catch((e) => {
            console.log("Error in updated class", e.response?.data?.message);
            setMessage(e.response?.data?.message || "Error updating class");
            setMessageType("error");
          })
          .finally(() => setLoading(false));

        Formik.resetForm();
      } else {
        axios
          .post(`${baseApi}/standard/create`, { ...values })
          .then((resp) => {
            console.log("Standard added successfully", resp);
            setMessage(resp.data.message);
            setMessageType("success");
            setLoading(false);
          })
          .catch((e) => {
            console.log("Error in added class", e.response?.data?.message);
            setMessage(e.response?.data?.message || "Error adding class");
            setMessageType("error");
          })
          .finally(() => setLoading(false));

        Formik.resetForm();
      }
    },
  });

  const fetchAllStandards = async () => {
    setLoading(true);
    try {
      console.log("Fetching all standards");
      const resp = await axios.get(`${baseApi}/standard/all`);
      console.log(resp);
      setStandards(resp.data.data);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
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
            type="number"
            onChange={Formik.handleChange}
            value={Formik.values.standard}
            onBlur={Formik.handleBlur}
            sx={{
              "& input[type=number]::-webkit-outer-spin-button": {
                WebkitAppearance: "none",
                margin: 0,
              },
              "& input[type=number]::-webkit-inner-spin-button": {
                WebkitAppearance: "none",
                margin: 0,
              },
            }}
          />

          {Formik.errors.standard && Formik.touched.standard ? (
            <p style={{ color: "red", textTransform: "capitalize" }}>
              {Formik.errors.standard}
            </p>
          ) : null}

          <TextField
            name="total_fees"
            label="Total Fees"
            type="number"
            onChange={Formik.handleChange}
            value={Formik.values.total_fees}
            onBlur={Formik.handleBlur}
            sx={{
              "& input[type=number]::-webkit-outer-spin-button": {
                WebkitAppearance: "none",
                margin: 0,
              },
              "& input[type=number]::-webkit-inner-spin-button": {
                WebkitAppearance: "none",
                margin: 0,
              },
            }}
          />
          {Formik.errors.total_fees && Formik.touched.total_fees ? (
            <p style={{ color: "red", textTransform: "capitalize" }}>
              {Formik.errors.total_fees}
            </p>
          ) : null}
          <Button sx={{ width: "120px" }} variant="contained" type="submit">
            {loading ? "Submiting..." : "Submit"}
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

      <TableContainer component={Paper} sx={{ mt: 4 }}>
        <Table sx={{ minWidth: 650 }} aria-label="subjects table">
          <TableHead>
            <TableRow>
              <TableCell align="left">No</TableCell>
              <TableCell align="center">Standard</TableCell>
              <TableCell align="right">Standard Fees</TableCell>
              <TableCell align="right">Action</TableCell>
            </TableRow>
          </TableHead>
          {loading ? (
            <TableBody>
              <TableRow>
                <TableCell colSpan={4} align="center">
                  <CircularProgress />
                </TableCell>
              </TableRow>
            </TableBody>
          ) : (
            <TableBody>
              {standards
                .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                .map((x) => (
                  <TableRow
                    key={x._id}
                    sx={{ "&:last-child td, &:last-child th": { border: 0 } }}
                  >
                    <TableCell align="left" component="th" scope="row">
                      {standards.indexOf(x) + 1}
                    </TableCell>
                    <TableCell align="center">{x.standard}</TableCell>
                    <TableCell align="right">{x.total_fees}</TableCell>
                    <TableCell align="right">
                      <Box>
                        <Button
                          onClick={() =>
                            handleEdit(x._id, x.standard, x.total_fees)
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
          )}
        </Table>
        {/* ✅ Pagination Controller */}
        <TablePagination
          rowsPerPageOptions={[2, 5, 10, 25]}
          component="div"
          count={standards.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </TableContainer>
    </>
  );
}
