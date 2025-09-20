import * as React from "react";
import axios from "axios";
import Box from "@mui/material/Box";
import ImageList from "@mui/material/ImageList";
import ImageListItem from "@mui/material/ImageListItem";
import ImageListItemBar from "@mui/material/ImageListItemBar";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import Modal from "@mui/material/Modal";

export default function Gallery() {
  const [open, setOpen] = React.useState(false);
  const [selectedSchool, setSelectedSchool] = React.useState(null);
  const [schools, setSchools] = React.useState([]);
  const handleOpen = (school) => {
    setSelectedSchool(school);
    setOpen(true);
  };
  const handleClose = () => {
    setOpen(false);
    setSelectedSchool(null);
  };

  React.useEffect(() => {
    axios
      .get(`http://localhost:5000/api/school/all`)
      .then((resp) => {
        // console.log("school", resp);
        setSchools(resp.data.data);
      })
      .catch((e) => {
        // setMessage(e.response.data.message);
        // setMessageType("error");
        console.log("Error", e);
      });
  }, []);

  return (
    <Box>
      <Typography
        variant="h4"
        sx={{
          textAlign: "center",
          marginTop: "40px",
          marginBottom: "40px",
          fontWeight: "bold",
          color: "black",
        }}
      >
        Registered Schools
      </Typography>
      <ImageList sx={{ width: "100%", height: "auto" }}>
        {schools.map((school) => (
          <ImageListItem key={school.school_image}>
            <img
              srcSet={`./images/uploaded/school/${school.school_image}?w=248&fit=crop&auto=format&dpr=2 2x`}
              src={`./images/uploaded/school/${school.school_image}?w=248&fit=crop&auto=format`}
              alt={school.school_name}
              loading="lazy"
              onClick={() => {
                handleOpen(school);
              }}
            />
            <ImageListItemBar title={school.school_name} position="below" />
          </ImageListItem>
        ))}
      </ImageList>

      <Modal
        open={open && selectedSchool}
        onClose={handleClose}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box
          component={"div"}
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            background: "#fff",
            padding: "20px",
            border: "none",
            outline: "none",
          }}
        >
          <Typography id="modal-modal-description" sx={{ mt: 2 }}>
            {selectedSchool && selectedSchool.school_name}{" "}
          </Typography>
          <img
            srcSet={`./images/uploaded/school/${
              selectedSchool && selectedSchool.school_image
            }`}
            src={`./images/uploaded/school/${
              selectedSchool && selectedSchool.school_image
            }`}
            style={{ maxHeight: "40vh" }}
            alt={"alt"}
          />
        </Box>
      </Modal>
    </Box>
  );
}
