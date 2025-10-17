import * as React from "react";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableRow from "@mui/material/TableRow";
import Paper from "@mui/material/Paper";
import axios from "axios";
import { baseApi } from "../../../environment";
import { CardMedia, FormControl, MenuItem, Select } from "@mui/material";
import { useParams } from "react-router-dom";
import { AuthContext } from "../../../context/AuthContext";
import MessageSnackbar from "../../../basc utility components/snackbar/MessageSnackbar";
import { Button } from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { useNavigate } from "react-router-dom";
export default function SingleStudentDetail() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { user } = React.useContext(AuthContext);

  const [message, setMessage] = React.useState(null);
  const [messageType, setMessageType] = React.useState("success");
  const handleMessageClose = () => setMessage("");

  const [studentDetails, setStudentDetails] = React.useState(null);
  const fetchStudentDetails = async () => {
    try {
      const response = await axios.get(`${baseApi}/student/fetch/${id}`);
      // console.log(response.data.student);
      setStudentDetails(response.data.student);
    } catch (error) {
      console.log(error);
    }
  };
  const handleStatusChange = (id, newStatus) => {
    axios
      .patch(`${baseApi}/student/status/${id}`, { status: newStatus })
      .then((resp) => {
        setMessage(resp.data.message);
        setMessageType("success");
        fetchStudentDetails();
      })
      .catch((err) => {
        setMessage(err.response?.data?.message || err.message);
        setMessageType("error");
      });
  };

  React.useEffect(() => {
    fetchStudentDetails();
  }, []);
  return (
    <>
      <Button variant="outlined" onClick={() => navigate("/school/students")}>
        <ArrowBackIcon /> Back
      </Button>
      {studentDetails && (
        <>
          {message && (
            <MessageSnackbar
              message={message}
              type={messageType}
              handleClose={handleMessageClose}
            />
          )}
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
                    <b>Student ID :</b>
                  </TableCell>
                  <TableCell align="right">
                    {studentDetails.student_id}
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>
                    <b>Name :</b>
                  </TableCell>
                  <TableCell align="right">
                    {studentDetails.first_name + " " + studentDetails.last_name}
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>
                    <b>Email :</b>
                  </TableCell>
                  <TableCell align="right">{studentDetails.email}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>
                    <b>Phone :</b>
                  </TableCell>
                  <TableCell align="right">{studentDetails.phone}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>
                    <b>DOB :</b>
                  </TableCell>
                  <TableCell align="right">
                    {studentDetails.dob.split("T")[0]}
                  </TableCell>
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
                    {studentDetails.standard?.standard} [
                    {studentDetails.student_class?.class_section}]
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
                    <b>Guardian :</b>
                  </TableCell>
                  <TableCell align="right">
                    {studentDetails.parent?.guardians?.map((g, i) => (
                      <div key={i}>
                        {g.name} ({g.relation}) - {g.email}
                      </div>
                    ))}
                  </TableCell>
                </TableRow>
                {user?.role?.toLowerCase() === "clerk" && (
                  <TableRow>
                    <TableCell>Status</TableCell>
                    <TableCell align="right">
                      <FormControl sx={{ mt: 1, minWidth: 120 }}>
                        <Select
                          value={studentDetails.status}
                          onChange={(e) =>
                            handleStatusChange(
                              studentDetails._id,
                              e.target.value
                            )
                          }
                        >
                          <MenuItem value="active">Active</MenuItem>
                          <MenuItem value="inactive">Inactive</MenuItem>
                          <MenuItem value="suspended">Suspended</MenuItem>
                        </Select>
                      </FormControl>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </>
      )}
    </>
  );
}
