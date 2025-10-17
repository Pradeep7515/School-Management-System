import React, { useRef, useState, useEffect } from "react";
import { baseApi } from "../../../environment";
import axios from "axios";
import { Box, Button, CardMedia, TextField } from "@mui/material";
import Typography from "@mui/material/Typography";
import EditIcon from "@mui/icons-material/Edit";
import MessageSnackbar from "../../../basc utility components/snackbar/MessageSnackbar";
import Footer from "../../../client/utility components/footer/Footer";
import { AuthContext } from "../../../context/AuthContext";

export default function Dashboard() {
  const { user } = React.useContext(AuthContext);
  const [school, setSchool] = useState(null);
  const [schoolName, setSchoolName] = useState(null);
  const [edit, setEdit] = useState(false);

  //image handling
  const [file, setFile] = useState(null);
  const [imageUrl, setImageUrl] = useState(null);
  const addImage = (e) => {
    const file = e.target.files[0];
    setImageUrl(URL.createObjectURL(file));
    setFile(file);
  };

  //Resetting image
  const fileInputRef = useRef(null);
  const handleClearFile = () => {
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    setFile(null);
    setImageUrl(null);
  };

  //message

  const [message, setMessage] = React.useState("");
  const [messageType, setMessageType] = React.useState("success");

  const handleMessageClose = () => {
    setMessage("");
  };

  const fetchSchool = () => {
    axios
      .get(`${baseApi}/school/fetch-single`)
      .then((resp) => {
        // console.log(resp);
        setSchool(resp.data.school);
        setSchoolName(resp.data.school.school_name);
      })
      .catch((e) => {
        console.log(e);
      });
  };
  useEffect(() => {
    fetchSchool();
  }, [message]);

  const handleEditSubmit = () => {
    const fd = new FormData();
    fd.append("school_name", schoolName);
    if (file) {
      fd.append("image", file, file.name);
    }
    axios
      .patch(`${baseApi}/school/update`, fd)
      .then((resp) => {
        console.log(resp);
        setMessage(resp.data.message);
        setMessageType("success");
        cancelEdit();
      })
      .catch((e) => {
        setMessage(e.response.data.message);
        setMessageType("error");
        console.log("Error", e);
      });
  };
  const cancelEdit = () => {
    setEdit(false);
    handleClearFile();
  };
  return (
    <>
      <h1>Dashboard</h1>
      {message && (
        <MessageSnackbar
          message={message}
          type={messageType}
          handleClose={handleMessageClose}
        />
      )}
      {edit && (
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
        >
          <Typography>Add School Picture</Typography>
          <TextField
            // helperText="Please enter your name"
            type="file"
            inputRef={fileInputRef}
            onChange={(e) => {
              addImage(e);
              s;
            }}
          />

          {imageUrl && (
            <Box>
              <CardMedia
                component={"img"}
                height={"240px"}
                image={imageUrl}
                alt="Uploaded"
              />
            </Box>
          )}

          <TextField
            label="School Name"
            value={schoolName}
            onChange={(e) => {
              setSchoolName(e.target.value);
            }}
          />
          <Button variant="contained" onClick={handleEditSubmit}>
            Submit Edit
          </Button>
          <Button variant="outlined" onClick={cancelEdit}>
            Cancel
          </Button>
        </Box>
      )}

      {school && (
        <Box
          sx={{
            position: "relative",
            height: "500px",
            width: "100%",
            backgroundImage: `url(/images/uploaded/school/${school.school_image})`, // ✅ Correct
            backgroundSize: "cover",
            backgroundPosition: "center",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Typography
            variant="h3"
            sx={{
              color: "black",
              backgroundColor: "azure",
              padding: "10px",
              borderRadius: "10px",
              boxShadow: "0 4px 8px rgba(0, 0, 0, 0.1)",
              fontWeight: "bold",
              opacity: "0.8",
            }}
          >
            {school.school_name}
          </Typography>
          {user.role === "SCHOOL" && (
            <Box sx={{ position: "absolute", bottom: "10px", right: "10px" }}>
              <Button
                variant="outlined"
                onClick={() => setEdit(true)}
                sx={{
                  backgroundColor: "white",
                  borderRadius: "50%",
                  height: "60px",
                  color: "black",
                }}
              >
                <EditIcon />
              </Button>
            </Box>
          )}
        </Box>
      )}
      <Box sx={{ mt: "2rem" }}>
        <Footer />
      </Box>
    </>
  );
}
