import * as React from "react";
import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import axios from "axios";
import MessageSnackbar from "../../../basc utility components/snackbar/MessageSnackbar";
import { clerkSchema } from "../../../yupSchema/clerkSchema";
import { useFormik } from "formik";
import {
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
} from "@mui/material";

export default function ClerkRegister() {
  const Formik = useFormik({
    initialValues: {
      name: "",
      email: "",
      password: "",
      confirm_password: "",
      age: "",
      gender: "",
      qualification: "",
      schoolId: "",
      role: "clerk",
    },
    validationSchema: clerkSchema,
    onSubmit: (values) => {
      axios
        .post("http://localhost:5000/api/clerk/register", values, {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        })
        .then((resp) => {
          setMessage(resp.data.message);
          setMessageType("success");
          Formik.resetForm();
        })
        .catch((err) => {
          setMessage(err.response?.data?.message || "Error registering");
          setMessageType("error");
        });
    },
  });
  const [message, setMessage] = React.useState("");
  const [messageType, setMessageType] = React.useState("success");

  const handleMessageClose = () => {
    setMessage("");
  };

  const [schools, setSchools] = React.useState([]);

  const fetchSchools = () => {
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
  };

  React.useEffect(() => {
    fetchSchools();
  }, []);

  return (
    <>
      <Box
        component={"div"}
        sx={{
          background:
            "url(https://cdn.pixabay.com/photo/2017/08/12/21/42/back2school-2635456_1280.png)",
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          height: "100%",
          display: "flex",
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
            width: { xs: "90vw", sm: "60vw", md: "40vw" }, // responsive
            p: 3,
            borderRadius: 3,
            boxShadow: 6,
            mb: "60px",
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
            noValidate
            autoComplete="off"
            onSubmit={Formik.handleSubmit}
          >
            <TextField
              name="name"
              label="Name"
              value={Formik.values.name}
              onChange={Formik.handleChange}
              onBlur={Formik.handleBlur}
            />
            {Formik.touched.name && Formik.errors.name && (
              <p style={{ color: "red" }}>{Formik.errors.name}</p>
            )}

            <TextField
              name="email"
              label="Email"
              value={Formik.values.email}
              onChange={Formik.handleChange}
              onBlur={Formik.handleBlur}
            />
            {Formik.touched.email && Formik.errors.email && (
              <p style={{ color: "red" }}>{Formik.errors.email}</p>
            )}

            <TextField
              type="password"
              name="password"
              label="Password"
              value={Formik.values.password}
              onChange={Formik.handleChange}
              onBlur={Formik.handleBlur}
            />
            {Formik.touched.password && Formik.errors.password && (
              <p style={{ color: "red" }}>{Formik.errors.password}</p>
            )}

            <TextField
              type="password"
              name="confirm_password"
              label="Confirm Password"
              value={Formik.values.confirm_password}
              onChange={Formik.handleChange}
              onBlur={Formik.handleBlur}
            />
            {Formik.touched.confirm_password &&
              Formik.errors.confirm_password && (
                <p style={{ color: "red" }}>{Formik.errors.confirm_password}</p>
              )}

            <TextField
              name="age"
              label="Age"
              value={Formik.values.age}
              onChange={Formik.handleChange}
              onBlur={Formik.handleBlur}
            />
            {Formik.touched.age && Formik.errors.age && (
              <p style={{ color: "red" }}>{Formik.errors.age}</p>
            )}

            <FormControl>
              <InputLabel id="demo-simple-select-label">Gender</InputLabel>
              <Select
                labelId="demo-simple-select-label"
                id="demo-simple-select"
                value={Formik.values.gender}
                label="Gender"
                name="gender"
                onChange={Formik.handleChange}
              >
                <MenuItem value={"Male"}>Male</MenuItem>
                <MenuItem value={"Female"}>Female</MenuItem>
                <MenuItem value={"Other"}>Other</MenuItem>
              </Select>
            </FormControl>
            {Formik.touched.gender && Formik.errors.gender && (
              <p style={{ color: "red" }}>{Formik.errors.gender}</p>
            )}

            <TextField
              name="qualification"
              label="Qualification"
              value={Formik.values.qualification}
              onChange={Formik.handleChange}
              onBlur={Formik.handleBlur}
            />
            {Formik.touched.qualification && Formik.errors.qualification && (
              <p style={{ color: "red" }}>{Formik.errors.qualification}</p>
            )}

            <TextField
              select
              name="schoolId"
              label="Select School"
              value={Formik.values.schoolId}
              onChange={Formik.handleChange}
              onBlur={Formik.handleBlur}
              SelectProps={{ native: true }}
            >
              <option value="">Select School</option>
              {schools.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.school_name}
                </option>
              ))}
            </TextField>
            {Formik.touched.schoolId && Formik.errors.schoolId && (
              <p style={{ color: "red" }}>{Formik.errors.schoolId}</p>
            )}

            <TextField
              select
              name="role"
              label="Role"
              value={Formik.values.role}
              onChange={Formik.handleChange}
              onBlur={Formik.handleBlur}
              SelectProps={{ native: true }}
            >
              <option value="clerk">Clerk</option>
              <option value="principal">Principal</option>
            </TextField>

            <Button type="submit" variant="contained" sx={{ marginTop: 2 }}>
              Register
            </Button>
          </Box>
        </Paper>
      </Box>
    </>
  );
}
