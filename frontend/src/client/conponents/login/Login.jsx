import * as React from "react";
import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";
import { useFormik } from "formik";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import axios from "axios";
import MessageSnackbar from "../../../basc utility components/snackbar/MessageSnackbar";
import { loginSchema } from "../../../yupSchema/loginSchema";
import { AuthContext } from "../../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import FormControl from "@mui/material/FormControl";
import Select from "@mui/material/Select";

export default function Login() {
  const [role, setRole] = React.useState("student");
  const navigate = useNavigate();
  const { login } = React.useContext(AuthContext);

  const [message, setMessage] = React.useState("");
  const [messageType, setMessageType] = React.useState("success");
  const handleMessageClose = () => {
    setMessage("");
  };
  const initialValues = {
    email: "",
    password: "",
  };
  const Formik = useFormik({
    initialValues,
    validationSchema: loginSchema,
    onSubmit: (values) => {
      let URL;
      if (role === "student") {
        URL = "http://localhost:5000/api/student/login";
      } else if (role === "teacher") {
        URL = "http://localhost:5000/api/teacher/login";
      } else if (role === "school") {
        URL = "http://localhost:5000/api/school/login";
      } else if (role === "parent") {
        URL = "http://localhost:5000/api/parent/login";
      }
      axios
        .post(URL, { ...values })
        .then((resp) => {
          const token = resp.headers.get("Authorization");
          if (token) {
            localStorage.setItem("token", token);
          }
          const user = resp.data.user;
          if (user) {
            localStorage.setItem("user", JSON.stringify(user));
          }
          login(resp.data.user);
          setMessage(resp.data.message);
          setMessageType("success");
          Formik.resetForm();
          navigate(
            role === "school"
              ? "/school"
              : role === "student"
              ? "/student"
              : role === "teacher"
              ? "/teacher"
              : role === "parent"
              ? "/parent"
              : "/"
          );
        })
        .catch((e) => {
          setMessage(e.response.data.message);
          setMessageType("error");
          console.log("Error", e);
        });
    },
  });

  return (
    <>
      <Box
        component={"div"}
        sx={{
          background:
            "url(https://cdn.pixabay.com/photo/2017/08/12/21/42/back2school-2635456_1280.png)",
          backgroundSize: "cover",
          backgroundRepeat: "no-repeat",
          height: "100%",
          minHeight: "80vh",
          paddingTop: "60px",
          paddingBottom: "60px",
        }}
      >
        {message && (
          <MessageSnackbar
            message={message}
            messageType={messageType}
            handleClose={handleMessageClose}
          />
        )}

        <Box
          component="form"
          sx={{
            "& > :not(style)": { m: 1 },
            display: "flex",
            flexDirection: "column",
            width: "50vw",
            minHeight: "230px",
            margin: "auto",
            background: "#fff",
          }}
          onSubmit={Formik.handleSubmit}
        >
          <Typography variant="h2" sx={{ textAlign: "center", margin: "20px" }}>
            Login
          </Typography>
          <FormControl fullWidth>
            <InputLabel id="demo-simple-select-label">Role</InputLabel>
            <Select
              labelId="demo-simple-select-label"
              id="demo-simple-select"
              value={role}
              label="Role"
              onChange={(e) => {
                setRole(e.target.value);
              }}
            >
              <MenuItem value={"student"}>Student</MenuItem>
              <MenuItem value={"teacher"}>Teacher</MenuItem>
              <MenuItem value={"school"}>School</MenuItem>
              <MenuItem value={"parent"}>Parent</MenuItem>
            </Select>
          </FormControl>

          {role === "school" ? (
            <TextField
              // helperText="Please enter your name"
              name="school"
              label="School"
              onChange={Formik.handleChange}
              value={Formik.values.school}
              onBlur={Formik.handleBlur}
            />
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

          <Button type="submit">Submit</Button>
        </Box>
      </Box>
    </>
  );
}
