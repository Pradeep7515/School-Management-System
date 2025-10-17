import React, { useEffect, useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Typography,
} from "@mui/material";
import Paper from "@mui/material/Paper";
import Button from "@mui/material/Button";
import axios from "axios";
import { baseApi } from "../../../environment";
import MessageSnackbar from "../../../basc utility components/snackbar/MessageSnackbar";

export default function ShowFees() {
  const [fees, setFees] = useState([]);
  const [studentFees, setStudentFees] = useState({});
  const [totalFees, setTotalFees] = useState(0);
  const [page, setPage] = React.useState(0);
  const [rowsPerPage, setRowsPerPage] = React.useState(5);

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0); // reset to first page when rows per page changes
  };

  const converDate = (dateData) => {
    const date = new Date(dateData);
    return (
      date.getDate() + "-" + (+date.getMonth() + 1) + "-" + date.getFullYear()
    );
  };

  const fetchStudentDetails = async () => {
    try {
      const response = await axios.get(`${baseApi}/student/fetch-single`);
      setTotalFees(response.data.student.standard.total_fees);
    } catch (error) {
      console.log(error);
    }
  };

  const fetchStudentFees = async () => {
    try {
      const response = await axios.get(`${baseApi}/fees/student/fees`);
      const data = response.data.data;
      setFees(data);
      // Group by student_id and sum amounts
      const grouped = data.reduce((acc, item) => {
        const studentId = item.student_id;
        const amount = Number(item.amount);

        if (!acc[studentId]) {
          acc[studentId] = 0;
        }
        acc[studentId] += amount;

        return acc;
      }, {});

      setStudentFees(grouped);
      // console.log("Grouped fees:", grouped);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchStudentFees();
    fetchStudentDetails();
  }, []);

  return (
    <>
      <Typography
        variant="h5"
        sx={{
          mb: 2,
          fontWeight: "bold",
          textAlign: "center",
        }}
      >
        Fees Status
      </Typography>
      <TableContainer component={Paper}>
        <Table sx={{ minWidth: 650 }} aria-label="fees table">
          <TableHead>
            <TableRow>
              <TableCell align="right">No</TableCell>
              <TableCell align="right">Date</TableCell>
              <TableCell align="right">Total Fees</TableCell>
              <TableCell align="right">Paid Fees</TableCell>
              <TableCell align="right">Due Fees</TableCell>
              <TableCell align="right">Status</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {fees.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align="center">
                  No fees found
                </TableCell>
              </TableRow>
            ) : (
              fees
                .reduce((acc, item, index) => {
                  const prevDue =
                    acc.length > 0 ? acc[acc.length - 1].due : totalFees;
                  const paid = Number(item.amount);
                  const due = prevDue - paid;

                  acc.push({
                    ...item,
                    index: index + 1,
                    paid,
                    due,
                  });

                  return acc;
                }, [])
                .slice(page * rowsPerPage, (page + 1) * rowsPerPage)
                .map((row) => (
                  <TableRow key={row._id}>
                    <TableCell align="right">{row.index}</TableCell>
                    <TableCell align="right">
                      {converDate(row.createAt)}
                    </TableCell>
                    <TableCell align="right">{totalFees}</TableCell>
                    <TableCell align="right">{row.paid}</TableCell>
                    <TableCell align="right">{row.due}</TableCell>
                    <TableCell align="right">
                      {row.due > 0 ? (
                        <Button variant="contained" color="error">
                          Due
                        </Button>
                      ) : (
                        <Button variant="contained" color="success">
                          Paid
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))
            )}
          </TableBody>
        </Table>
        {/* ✅ Pagination Controller */}
        <TablePagination
          rowsPerPageOptions={[2, 5, 10, 25]}
          component="div"
          count={fees.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </TableContainer>
    </>
  );
}
