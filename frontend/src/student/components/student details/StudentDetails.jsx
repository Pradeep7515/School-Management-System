import * as React from "react";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Paper from "@mui/material/Paper";
import axios from "axios";
import { baseApi } from "../../../environment";
import { CardMedia } from "@mui/material";

export default function StudentDetails() {
  const [studentDetails, setStudentDetails] = React.useState(null);
  const fetchStudentDetails = async () => {
    try {
      const response = await axios.get(`${baseApi}/student/fetch-single`);
      console.log(response.data.student);
      setStudentDetails(response.data.student);
    } catch (error) {
      console.log(error);
    }
  };

  React.useEffect(() => {
    fetchStudentDetails();
  }, []);
  return (
    <>
      {studentDetails && (
        <>
          <CardMedia
            image={"/images/uploaded/student/" + studentDetails.student_image}
            component="img"
            sx={{
              borderRadius: "50%",
              width: "310px",
              height: "310px",
              margin: "auto",
            }}
          />
          <TableContainer component={Paper}>
            <Table sx={{ minWidth: 650 }} aria-label="simple table">
              <TableBody>
                <TableRow>
                  <TableCell>
                    <b>Name :</b>
                  </TableCell>
                  <TableCell align="right">{studentDetails.name}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>
                    <b>Email :</b>
                  </TableCell>
                  <TableCell align="right">{studentDetails.email}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>
                    <b>Age :</b>
                  </TableCell>
                  <TableCell align="right">{studentDetails.age}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>
                    <b>Class :</b>
                  </TableCell>
                  <TableCell align="right">
                    {studentDetails.student_class.class_text}
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>
                    <b>Gender :</b>
                  </TableCell>
                  <TableCell align="right">{studentDetails.gender}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>
                    <b>Gaurdain :</b>
                  </TableCell>
                  <TableCell align="right">{studentDetails.guardian}</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>
        </>
      )}
    </>
  );
}
