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

export default function Attendee({ classId, handleMessage, message }) {
  const [teachers, setteachers] = useState([]);
  const [selectedTeacher, setSelectedTeacher] = useState("");

  const handleSubmit = async () => {
    try {
      if (selectedTeacher) {
        const response = await axios.patch(
          `${baseApi}/class/update/${classId}`,
          {
            attendee: selectedTeacher,
          }
        );
        console.log(response, "submit attendee");
        handleMessage("Success in attendee save/update", "success");
        setSelectedTeacher("");
      } else {
        handleMessage("Please select a teacher first.", "error");
      }
    } catch (error) {
      console.log(error);
      handleMessage("Failed to update attendee", "error");
    }
  };
  const [attendee, setAttendee] = useState(null);

  const fectchClassDetails = async () => {
    if (classId) {
      const response = await axios.get(`${baseApi}/class/single/${classId}`);
      setAttendee(
        response.data.data.attendee ? response.data.data.attendee : null
      );
      console.log("Singleclass details", response);
    }
  };

  const fetchteachers = () => {
    axios
      .get(`${baseApi}/teacher/all`, { params: {} })
      .then((resp) => {
        const getactiveTeachers = resp.data.data.filter(
          (x) => x.status === "active"
        );
        console.log("Active teachers", getactiveTeachers);
        setteachers(getactiveTeachers);
      })
      .catch((error) => {
        console.log(error);
      });
  };

  useEffect(() => {
    fetchteachers();
    fectchClassDetails();
  }, [classId, message]);

  return (
    <>
      <Typography
        sx={{ fontWeight: "bold", mb: "10px", mt: "10px", fontSize: "20px" }}
      >
        Select Teacher
      </Typography>
      <Box>
        {attendee && (
          <Box
            component={"div"}
            sx={{
              display: "flex",
              flexDirection: "row",
              justifyContent: "center",
            }}
          >
            <Typography variant="h5">Attendee Teacher : </Typography>
            <Typography variant="h5">{attendee.name}</Typography>
          </Box>
        )}
        <FormControl sx={{ width: "180px", ml: "5px" }}>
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
        {attendee ? (
          <Button onClick={handleSubmit}>Change Attendee</Button>
        ) : (
          <Button onClick={handleSubmit}>Select Attendee</Button>
        )}
      </Box>
    </>
  );
}
