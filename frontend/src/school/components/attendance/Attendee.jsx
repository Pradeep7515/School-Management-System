import { useEffect, useState } from "react";
import { baseApi } from "../../../environment";
import axios from "axios";
import Box from "@mui/material/Box";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";

export default function Attendee({ classId }) {
  const [teachers, setteachers] = useState([]);
  const [selectedTeacher, setSelectedTeacher] = useState("");

  const handleSubmit = async () => {
    try {
      const response = await axios.patch(`${baseApi}/class/update/${classId}`, {
        attendee: selectedTeacher,
      });
      console.log(response, "submit attendee");
    } catch (error) {
      console.log(error);
    }
  };

  const fetchteachers = () => {
    axios
      .get(`${baseApi}/teacher/all`, { params: {} })
      .then((resp) => {
        setteachers(resp.data.data);
      })
      .catch((error) => {
        console.log(error);
      });
  };

  useEffect(() => {
    fetchteachers();
  }, [classId]);

  return (
    <>
      <Typography
        sx={{ fontWeight: "bold", mb: "10px", mt: "10px", fontSize: "20px" }}
      >
        Select Teacher
      </Typography>
      <Box>
        <FormControl sx={{ width: "180px", ml: "10px" }}>
          <InputLabel id="demo-simple-select-label">Select Teacher </InputLabel>
          <Select
            label="Teachers"
            value={selectedTeacher}
            onChange={(e) => {
              setSelectedTeacher(e.target.value);
            }}
          >
            <MenuItem value="">Select Teacher</MenuItem>
            {teachers &&
              teachers.map((x) => {
                return (
                  <MenuItem key={x._id} value={x._id}>
                    {x.name}
                  </MenuItem>
                );
              })}
          </Select>
        </FormControl>
        <Button onClick={handleSubmit}>Submit</Button>
      </Box>
    </>
  );
}
