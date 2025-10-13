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
import { Paper } from "@mui/material";

export default function Login() {
  const [role, setRole] = React.useState("student");
  const navigate = useNavigate();
  const { login } = React.useContext(AuthContext);

  const [message, setMessage] = React.useState("");
  const [messageType, setMessageType] = React.useState("success");
  const handleMessageClose = () => setMessage("");

  const initialValues = { email: "", password: "" };

  const Formik = useFormik({
    initialValues,
    validationSchema: loginSchema,
    onSubmit: (values) => {
      let URL;
      if (role === "student") URL = "http://localhost:5000/api/student/login";
      else if (role === "teacher")
        URL = "http://localhost:5000/api/teacher/login";
      else if (role === "school")
        URL = "http://localhost:5000/api/school/login";
      else if (role === "clerk" || role === "principal")
        URL = "http://localhost:5000/api/clerk/login"; // Clerk & Principal
      else if (role === "parent")
        URL = "http://localhost:5000/api/parent/login";

      // For clerk/principal, include role in payload for role-specific validation
      const payload =
        role === "clerk" || role === "principal" ? { ...values, role } : values;

      console.log("Login payload being sent:", {
        email: values.email,
        passwordLength: values.password.length,
        passwordFirstChars: values.password.substring(0, 15),
      });

      axios
        .post(URL, payload)
        .then((resp) => {
          // Save JWT token from response
          const token = resp.data.token || resp.headers["authorization"];
          if (token) localStorage.setItem("token", token);

          // Save user info
          const user = resp.data.user;
          if (user) localStorage.setItem("user", JSON.stringify(user));

          login(user);
          setMessage(resp.data.message);
          setMessageType("success");
          Formik.resetForm();

          // Redirect based on role
          if (role === "student") navigate("/student");
          else if (role === "teacher") navigate("/teacher");
          else if (
            role === "school" ||
            role === "clerk" ||
            role === "principal"
          )
            navigate("/school");
          else if (role === "parent") navigate("/parent");
        })
        .catch((e) => {
          setMessage(e.response?.data?.message || "Login failed");
          setMessageType("error");
          console.log("Login error:", e);
        });
    },
  });

  return (
    <Box
      component={"div"}
      sx={{
        background:
          "url(https://cdn.pixabay.com/photo/2017/08/12/21/42/back2school-2635456_1280.png)",
        backgroundSize: "cover", // cover the entire viewport
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        width: "100vw", // full width
        height: "calc(100vh - 125.5px)",
        overflow: "hidden", // hide scrollbars
        display: "flex", // center the content
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      {message && (
        <MessageSnackbar
          message={message}
          messageType={messageType}
          handleClose={handleMessageClose}
        />
      )}
      <Paper
        sx={{
          width: { xs: "90vw", sm: "60vw", md: "40vw" }, // responsive
          p: 3,
          borderRadius: 3,
          boxShadow: 6,
        }}
      >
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
          <Typography variant="h4" sx={{ textAlign: "center", margin: "20px" }}>
            Login
          </Typography>

          {/* Role Selection */}
          <FormControl>
            <InputLabel>Role</InputLabel>
            <Select value={role} onChange={(e) => setRole(e.target.value)}>
              <MenuItem value="student">Student</MenuItem>
              <MenuItem value="teacher">Teacher</MenuItem>
              {/* <MenuItem value="school">School</MenuItem> */}
              <MenuItem value="clerk">Clerk</MenuItem>
              <MenuItem value="principal">Principal</MenuItem>
              <MenuItem value="parent">Parent</MenuItem>
            </Select>
          </FormControl>

          {/* Email */}
          <TextField
            name="email"
            label="Email"
            onChange={Formik.handleChange}
            value={Formik.values.email}
            onBlur={Formik.handleBlur}
          />
          {Formik.errors.email && Formik.touched.email && (
            <p style={{ color: "red" }}>{Formik.errors.email}</p>
          )}

          {/* Password */}
          <TextField
            type="password"
            name="password"
            label="Password"
            onChange={Formik.handleChange}
            value={Formik.values.password}
            onBlur={Formik.handleBlur}
          />
          {Formik.errors.password && Formik.touched.password && (
            <p style={{ color: "red" }}>{Formik.errors.password}</p>
          )}

          <Button variant="contained" type="submit">
            Submit
          </Button>
        </Box>
      </Paper>
    </Box>
  );
}
