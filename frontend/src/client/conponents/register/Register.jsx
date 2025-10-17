import * as React from "react";
import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";
import { useFormik } from "formik";
import { registerSchema } from "../../../yupSchema/registerSchema";
import Button from "@mui/material/Button";
import CardMedia from "@mui/material/CardMedia";
import Typography from "@mui/material/Typography";
import axios from "axios";
import MessageSnackbar from "../../../basc utility components/snackbar/MessageSnackbar";
import { Paper } from "@mui/material";

export default function Register() {
  const [file, setFile] = React.useState(null);
  const [imageUrl, setImageUrl] = React.useState(null);
  const addImage = (e) => {
    const file = e.target.files[0];
    setImageUrl(URL.createObjectURL(file));
    setFile(file);
    // Formik.setFieldValue("image", file);
  };

  //Resetting image
  const fileInputRef = React.useRef(null);
  const handleClearFile = () => {
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    setFile(null);
    setImageUrl(null);
  };

  const initialValues = {
    school_name: "",
    email: "",
    owner_name: "",
    password: "",
    confirm_password: "",
  };
  const Formik = useFormik({
    initialValues,
    validationSchema: registerSchema,
    onSubmit: (values) => {
      if (file) {
        console.log("register submit values", values);
        const fd = new FormData();
        fd.append("image", file, file.name);
        fd.append("school_name", values.school_name);
        fd.append("email", values.email);
        fd.append("owner_name", values.owner_name);
        fd.append("password", values.password);

        axios
          .post(`http://localhost:5000/api/school/register`, fd)
          .then((resp) => {
            console.log(resp);
            setMessage(resp.data.message);
            setMessageType("success");
            Formik.resetForm();
            handleClearFile();
          })
          .catch((e) => {
            setMessage(e.response.data.message);
            setMessageType("error");
            console.log("Error", e);
          });
      } else {
        setMessage("Please Add School Image");
        setMessageType("error");
      }
    },
  });

  const [message, setMessage] = React.useState("");
  const [messageType, setMessageType] = React.useState("success");

  const handleMessageClose = () => {
    setMessage("");
  };

  return (
    <>
      <Box
        component={"div"}
        sx={{
          background:
            "url(https://cdn.pixabay.com/photo/2017/08/12/21/42/back2school-2635456_1280.png)",
          backgroundSize: "cover", // cover the entire viewport
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          // width: "100vw", // full width
          height: "100%",
          display: "flex", // center the content
          justifyContent: "center",
          alignItems: "center",
          paddingTop: "60px",
        }}
      >
        {message && (
          <MessageSnackbar
            message={message}
            type={messageType}
            handleClose={handleMessageClose}
          />
        )}
        <Paper
          sx={{
            pb: 2,
            mb: "60px",
            width: { xs: "90vw", sm: "60vw", md: "40vw" }, // responsive
            p: 3,
            borderRadius: 3,
            boxShadow: 6,
          }}
        >
          <Typography variant="h2" sx={{ textAlign: "center" }}>
            Register
          </Typography>

          <Box
            component="form"
            sx={{
              "& > :not(style)": { m: 1 },
              display: "flex",
              flexDirection: "column",
              gap: 1,
            }}
            onSubmit={Formik.handleSubmit}
          >
            <Typography>Add School Picture</Typography>
            <TextField
              // helperText="Please enter your name"
              type="file"
              inputRef={fileInputRef}
              onChange={(e) => {
                addImage(e);
              }}
            />
            {Formik.errors?.file && Formik.errors.files.message}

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
              // helperText="Please enter your name"
              name="school_name"
              label="School Name"
              onChange={Formik.handleChange}
              value={Formik.values.school_name}
              onBlur={Formik.handleBlur}
            />
            {Formik.errors.school_name && Formik.touched.school_name ? (
              <p style={{ color: "red", textTransform: "capitalize" }}>
                {Formik.errors.school_name}
              </p>
            ) : null}

            <TextField
              // helperText="Please enter your name"
              name="email"
              label="Email"
              onChange={Formik.handleChange}
              value={Formik.values.email}
              onBlur={Formik.handleBlur}
            />
            {Formik.errors.email && Formik.touched.email ? (
              <p style={{ color: "red", textTransform: "capitalize" }}>
                {Formik.errors.email}
              </p>
            ) : null}

            <TextField
              // helperText="Please enter your name"
              name="owner_name"
              label="Owner Name"
              onChange={Formik.handleChange}
              value={Formik.values.owner_name}
              onBlur={Formik.handleBlur}
            />
            {Formik.errors.owner_name && Formik.touched.owner_name ? (
              <p style={{ color: "red", textTransform: "capitalize" }}>
                {Formik.errors.owner_name}
              </p>
            ) : null}

            <TextField
              // helperText="Please enter your name"
              type="password"
              name="password"
              label="Password"
              onChange={Formik.handleChange}
              value={Formik.values.password}
              onBlur={Formik.handleBlur}
            />
            {Formik.errors.password && Formik.touched.password ? (
              <p style={{ color: "red", textTransform: "capitalize" }}>
                {Formik.errors.password}
              </p>
            ) : null}

            <TextField
              // helperText="Please enter your name"
              type="password"
              name="confirm_password"
              label="Confirm Password"
              onChange={Formik.handleChange}
              value={Formik.values.confirm_password}
              onBlur={Formik.handleBlur}
            />
            {Formik.errors.confirm_password &&
            Formik.touched.confirm_password ? (
              <p style={{ color: "red", textTransform: "capitalize" }}>
                {Formik.errors.confirm_password}
              </p>
            ) : null}

            <Button
              sx={{ width: "150px", marginTop: "10px", alignSelf: "center" }}
              type="submit"
              variant="contained"
            >
              Submit
            </Button>
          </Box>
        </Paper>
      </Box>
    </>
  );
}
