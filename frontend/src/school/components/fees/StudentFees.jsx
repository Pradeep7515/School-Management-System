import * as React from "react";
import { useState, useEffect } from "react";
import axios from "axios";
import { useFormik } from "formik";
import * as yup from "yup";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Box,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  Typography,
} from "@mui/material";
import MessageSnackbar from "../../../basc utility components/snackbar/MessageSnackbar";
import { baseApi } from "../../../environment";
import TablePagination from "@mui/material/TablePagination"; // add this

export default function StudentFees() {
  const [students, setStudents] = useState([]);
  const [studentFees, setStudentFees] = useState([]);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [remainingBalance, setRemainingBalance] = useState(0);
  const [studentPaid, setStudentPaid] = useState(0);
  const [classes, setClasses] = React.useState([]);
  const [selectedClass, setSelectedClass] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const [page, setPage] = React.useState(0);
  const [rowsPerPage, setRowsPerPage] = React.useState(5);

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0); // reset to first page when rows per page changes
  };

  // fetch class data
  const fetchClasses = async () => {
    try {
      await axios.get(`${baseApi}/class/all`).then((resp) => {
        setClasses(resp.data.data);
      });
    } catch (error) {
      console.log(error);
    }
  };

  const handleMessageClose = () => setMessage("");

  const fetchStudents = async () => {
    try {
      const response = await axios.get(`${baseApi}/student/all`);
      setStudents(response.data.data);
      console.log(response.data.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchStudentFees = async () => {
    try {
      const response = await axios.get(`${baseApi}/fees/all`);
      setStudentFees(response.data.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchStudents();
    fetchStudentFees();
  }, [message]);

  // Calculate paid & remaining when student changes
  const handleStudentChange = (studentId) => {
    const student = students.find((s) => s._id === studentId);
    setSelectedStudent(student);

    const feesForStudent = studentFees.filter(
      (f) => f.student_id?._id === studentId
    );
    const paid = feesForStudent.reduce((sum, f) => sum + Number(f.amount), 0);
    setStudentPaid(paid);

    const totalFees = Number(student?.standard?.total_fees);

    console.log("totalFees", totalFees);
    console.log("paid", paid);
    setRemainingBalance(totalFees - paid);
    formik.setFieldValue("student_id", studentId);
    formik.setFieldValue("amount", "");
  };

  // Dynamic schema based on remaining balance
  const getFeesSchema = (remaining) =>
    yup.object({
      student_id: yup.string().required("Student is required"),
      amount: yup
        .number()
        .typeError("Amount must be a number")
        .required("Amount is required")
        .max(remaining, `Amount cannot exceed remaining balance: ${remaining}`),
    });

  const formik = useFormik({
    initialValues: { student_id: "", amount: "" },
    enableReinitialize: true,
    validationSchema: getFeesSchema(remainingBalance),
    onSubmit: async (values) => {
      try {
        if (values.amount <= 0) {
          setMessage("Amount must be greater than 0");
          setMessageType("error");
          return;
        }
        await axios.post(`${baseApi}/fees/create`, {
          studentId: values.student_id,
          amount: values.amount,
        });

        setMessage("Fees created successfully");
        setMessageType("success");
        formik.resetForm();

        // 🔹 Reset state after submit
        setSelectedStudent(null);
        setSelectedClass("");
        setRemainingBalance(0);
        setStudentPaid(0);

        fetchStudentFees();
      } catch (err) {
        console.error(err);
        setMessage("Error creating fees");
        setMessageType("error");
      }
    },
  });

  React.useEffect(() => {
    fetchClasses();
  }, []);

  const formatDate = (date) => new Date(date).toLocaleDateString();

  // Filter students by selected class
  const filteredStudents = students.filter(
    (s) => s.student_class?._id === selectedClass
  );

  // Filter table by search query
  const filteredFees = studentFees.filter((fee) => {
    const studentName =
      `${fee.student_id?.first_name} ${fee.student_id?.last_name}`.toLowerCase();
    const studentId = fee.student_id?.student_id?.toLowerCase() || "";
    const amount = String(fee.amount || "");
    const query = searchQuery.toLowerCase();
    return (
      studentName.includes(query) ||
      studentId.includes(query) ||
      amount.includes(query)
    );
  });

  return (
    <>
      {message && (
        <MessageSnackbar
          message={message}
          messageType={messageType}
          handleClose={handleMessageClose}
        />
      )}

      <Paper sx={{ p: 2, mb: 2 }}>
        <Box
          component="form"
          noValidate
          autoComplete="off"
          onSubmit={formik.handleSubmit}
          sx={{ width: "24vw", minWidth: "310px", margin: "auto" }}
        >
          <Typography variant="h4" sx={{ mb: 2 }}>
            Add Student Fees
          </Typography>
          {/* Class Select */}
          <FormControl fullWidth sx={{ mb: 2 }}>
            <InputLabel id="class-select-label">Student Class</InputLabel>
            <Select
              labelId="class-select-label"
              value={selectedClass || ""}
              onChange={(e) => {
                setSelectedClass(e.target.value);
                formik.setFieldValue("student_id", ""); // reset student
                setSelectedStudent(null);
              }}
            >
              <MenuItem value="">Select class</MenuItem>
              {classes.map((x) => (
                <MenuItem key={x._id} value={x._id}>
                  {x.class_standard?.standard} ({x.class_section})
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {/* Student Select */}
          <FormControl fullWidth sx={{ mb: 2 }} disabled={!selectedClass}>
            <InputLabel>Student</InputLabel>
            <Select
              name="student_id"
              value={formik.values.student_id || ""}
              onChange={(e) => handleStudentChange(e.target.value)}
            >
              <MenuItem value="">Select student</MenuItem>
              {filteredStudents.map((s) => (
                <MenuItem key={s._id} value={s._id}>
                  {s.student_id} - {s.first_name} {s.last_name}
                </MenuItem>
              ))}
              {selectedClass &&
                students.filter((s) => s.student_class?._id === selectedClass)
                  .length === 0 && (
                  <MenuItem disabled>No students available</MenuItem>
                )}
            </Select>
            {formik.touched.student_id && formik.errors.student_id && (
              <p style={{ color: "red" }}>{formik.errors.student_id}</p>
            )}
          </FormControl>

          {/* Amount Input */}
          <TextField
            name="amount"
            label="Amount"
            variant="filled"
            fullWidth
            sx={{ mb: 1 }}
            value={formik.values.amount || ""}
            onChange={(e) => {
              let value = e.target.value.replace(/[^0-9]/g, "");
              if (Number(value) > remainingBalance)
                value = remainingBalance.toString();
              formik.setFieldValue("amount", value);
            }}
            disabled={!formik.values.student_id}
          />
          {formik.touched.amount && formik.errors.amount && (
            <p style={{ color: "red" }}>{formik.errors.amount}</p>
          )}

          {/* Remaining balance */}
          {selectedStudent && (
            <Typography sx={{ mb: 2 }}>
              Total Fees: {selectedStudent.standard?.total_fees} | Already Paid:{" "}
              {studentPaid} | Remaining:{" "}
              {remainingBalance >= 0 ? remainingBalance : 0}
            </Typography>
          )}

          <Button type="submit" variant="contained" fullWidth>
            Submit
          </Button>
        </Box>
      </Paper>

      {/* Search bar */}
      <TextField
        label="Search"
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        sx={{ mb: 2 }}
      />

      {/* Student Fees Table */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>No</TableCell>
              <TableCell>Date</TableCell>
              <TableCell>Student</TableCell>
              <TableCell>Student ID</TableCell>
              <TableCell>Amount</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredFees.length <= 0 ? (
              <TableRow>
                <TableCell colSpan={5} align="center">
                  No fees found
                </TableCell>
              </TableRow>
            ) : (
              filteredFees
                .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                .map((fee, index) => (
                  <TableRow key={fee._id}>
                    <TableCell>{index + 1}</TableCell>
                    <TableCell>{formatDate(fee.createAt)}</TableCell>
                    <TableCell>
                      {fee.student_id?.first_name} {fee.student_id?.last_name}
                    </TableCell>
                    <TableCell>{fee.student_id?.student_id}</TableCell>
                    <TableCell>{fee.amount}</TableCell>
                  </TableRow>
                ))
            )}
          </TableBody>
        </Table>
        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={studentFees.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </TableContainer>
    </>
  );
}
