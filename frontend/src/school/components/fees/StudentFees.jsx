import * as React from "react";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Paper from "@mui/material/Paper";
import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";
import axios from "axios";
import { baseApi } from "../../../environment";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import FormControl from "@mui/material/FormControl";
import Select from "@mui/material/Select";
import { useState, useEffect } from "react";

import { useFormik } from "formik";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import MessageSnackbar from "../../../basc utility components/snackbar/MessageSnackbar";
import { assignmentSchema } from "../../../yupSchema/assignmentSchema";
import { feesSchema } from "../../../yupSchema/feesSchema";

export default function StudentFees() {
  const [studentFees, setStudentFees] = useState([]);
  const [selectedClass, setSelectedClass] = useState("");

  const [message, setMessage] = React.useState("");
  const [messageType, setMessageType] = React.useState("success");
  const handleMessageClose = () => {
    setMessage("");
  };

  const initialValues = {
    student_id: "",
    amount: "",
  };

  const Formik = useFormik({
    initialValues,
    validationSchema: feesSchema,
    onSubmit: async (values) => {
      try {
        let URL = `${baseApi}/fees/create`;

        const response = await axios.post(URL, {
          studentId: values.student_id,
          amount: values.amount,
        });
        console.log("Fees created successfully", response.data);
        setMessage("Fees created successfully");
        setMessageType("success");
        Formik.resetForm();
        // setSelectedClass("");
      } catch (error) {
        console.log("Error creating fees", error);
        setMessage("Error creating fees");
        setMessageType("error");
      }
    },
  });

  const [classes, setClasses] = useState([]);

  const fetchClasses = async () => {
    try {
      const response = await axios.get(`${baseApi}/class/all`);
      setClasses(response.data.data);
      setSelectedClass(response.data.data[0]._id);
    } catch (error) {
      console.log(error);
    }
  };

  const fetchStudentFees = async () => {
    try {
      const response = await axios.get(`${baseApi}/fees/all`);
      setStudentFees(response.data.data);
      console.log(response.data.data);
    } catch (error) {
      console.log(error);
    }
  };
  const [students, setStudents] = useState([]);

  const fetchStudents = async () => {
    try {
      const response = await axios.get(`${baseApi}/student/all`);
      setStudents(response.data.data);
      console.log(response.data.data);
    } catch (error) {
      console.log(error);
    }
  };
  const converDate = (dateData) => {
    const date = new Date(dateData);
    return (
      date.getDate() + "-" + (+date.getMonth() + 1) + "-" + date.getFullYear()
    );
  };

  useEffect(() => {
    fetchClasses();
  }, []);

  useEffect(() => {
    fetchStudentFees();
    fetchStudents();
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
          noValidate
          autoComplete="off"
          onSubmit={Formik.handleSubmit}
          sx={{ width: "24vw", minWidth: "310px", margin: "auto" }}
        >
          <Typography variant="h4">Add Student Fees</Typography>

          <FormControl fullWidth sx={{ mt: "10px" }}>
            <InputLabel id="demo-simple-select-label">Student Id</InputLabel>
            <Select
              name="student_id"
              onChange={Formik.handleChange}
              onBlur={Formik.handleBlur}
              label="Student Id"
              variant="filled"
              fullWidth
              value={Formik.values.student_id || ""}
            >
              <MenuItem value="">Select student</MenuItem>
              {students &&
                students.map((x) => {
                  return (
                    <MenuItem key={x._id} value={x._id}>
                      {x.student_id}
                    </MenuItem>
                  );
                })}
            </Select>
          </FormControl>

          {Formik.errors.student_id && Formik.touched.student_id ? (
            <p style={{ color: "red", textTransform: "capitalize" }}>
              {Formik.errors.student_id}
            </p>
          ) : null}

          <TextField
            name="amount"
            onChange={Formik.handleChange}
            onBlur={Formik.handleBlur}
            label="Amount"
            variant="filled"
            fullWidth
            value={Formik.values.amount || ""}
          />

          {Formik.errors.amount && Formik.touched.amount ? (
            <p style={{ color: "red", textTransform: "capitalize" }}>
              {Formik.errors.amount}
            </p>
          ) : null}
          {/* 
          <TextField
            name="description"
            onChange={Formik.handleChange}
            onBlur={Formik.handleBlur}
            label="Description"
            variant="filled"
            fullWidth
            value={Formik.values.description || ""}
          />

          {Formik.errors.description && Formik.touched.description ? (
            <p style={{ color: "red", textTransform: "capitalize" }}>
              {Formik.errors.description}
            </p>
          ) : null} */}
          <Button sx={{ mt: "20px" }} type="submit" variant="contained">
            Submit
          </Button>
        </Box>
      </Paper>
      <TableContainer component={Paper}>
        <Table sx={{ minWidth: 650 }} aria-label="simple table">
          <TableHead>
            <TableRow>
              <TableCell align="right">No</TableCell>
              <TableCell align="right">Date</TableCell>
              <TableCell align="right">Student Name</TableCell>
              <TableCell align="right">Student Id</TableCell>
              <TableCell align="right">Amount</TableCell>
              <TableCell align="right">Action</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {studentFees &&
              studentFees.map((studentfees) => (
                <TableRow
                  key={studentfees._id}
                  sx={{ "&:last-child td, &:last-child th": { border: 0 } }}
                >
                  <TableCell align="right">
                    {studentFees.indexOf(studentfees) + 1}
                  </TableCell>
                  <TableCell align="right" component="th" scope="row">
                    {converDate(studentfees.createAt)}
                  </TableCell>

                  <TableCell align="right" component="th" scope="row">
                    {studentfees.student_id?.first_name +
                      " " +
                      studentfees.student_id?.last_name}
                  </TableCell>
                  <TableCell align="right">
                    {studentfees.student_id?.student_id}
                  </TableCell>
                  <TableCell align="right">{studentfees.amount}</TableCell>
                  <TableCell align="right"></TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>
      </TableContainer>
    </>
  );
}
