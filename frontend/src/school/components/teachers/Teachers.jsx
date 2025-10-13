import * as React from "react";
import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";
import { useFormik } from "formik";
import Button from "@mui/material/Button";
import CardMedia from "@mui/material/CardMedia";
import Typography from "@mui/material/Typography";
import axios from "axios";
import {
  teacherEditSchema,
  teacherSchema,
} from "../../../yupSchema/teacherSchema";
import MessageSnackbar from "../../../basc utility components/snackbar/MessageSnackbar";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import { baseApi } from "../../../environment.js";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Chip from "@mui/material/Chip";
import Paper from "@mui/material/Paper";

export default function Teachers() {
  const [file, setFile] = React.useState(null);
  const [imageUrl, setImageUrl] = React.useState(null);
  const [teachers, setTeachers] = React.useState([]);
  const [proxyOptions, setProxyOptions] = React.useState([]);
  const [message, setMessage] = React.useState("");
  const [messageType, setMessageType] = React.useState("success");
  const [params, setParams] = React.useState({});
  const [subjects, setSubjects] = React.useState([]);

  const addImage = (e) => {
    const file = e.target.files[0];
    setImageUrl(URL.createObjectURL(file));
    setFile(file);
  };

  const fetchSubjects = () => {
    axios
      .get(`${baseApi}/subject/all`)
      .then((resp) => setSubjects(resp.data.data || []))
      .catch(console.error);
  };

  const fileInputRef = React.useRef(null);
  const handleClearFile = () => {
    if (fileInputRef.current) fileInputRef.current.value = "";
    setFile(null);
    setImageUrl(null);
  };

  const fetchTeachers = () => {
    axios
      .get(`${baseApi}/teacher/all`, { params })
      .then((resp) => {
        setTeachers(resp.data.data);
        setProxyOptions(resp.data.data);
      })
      .catch(console.error);
  };

  React.useEffect(() => {
    fetchTeachers();
  }, [message, params]);

  React.useEffect(() => {
    fetchSubjects();
  }, []);

  const initialValues = {
    name: "",
    email: "",
    age: "",
    qualification: "",
    gender: "",
    password: "",
    confirm_password: "",
    proxy_teacher: "",
    subjects: [],
  };

  const Formik = useFormik({
    initialValues,
    validationSchema: teacherSchema,
    onSubmit: (values) => {
      const fd = new FormData();
      fd.append("name", values.name);
      fd.append("email", values.email);
      fd.append("age", values.age);
      fd.append("gender", values.gender);
      fd.append("qualification", values.qualification);
      if (values.proxy_teacher)
        fd.append("proxy_teacher", values.proxy_teacher);
      if (Array.isArray(values.subjects))
        fd.append("subjects", JSON.stringify(values.subjects));
      if (file) fd.append("image", file, file.name);
      if (values.password) fd.append("password", values.password);

      const request = axios.post(`${baseApi}/teacher/register`, fd);

      request
        .then((resp) => {
          setMessage(resp.data.message);
          setMessageType("success");
          Formik.resetForm();
          handleClearFile();
        })
        .catch((err) => {
          const backendMessage = err.response?.data?.message || err.message;
          setMessage("Error: " + backendMessage);
          setMessageType("error");
        });
    },
  });

  const handleMessageClose = () => setMessage("");

  const handleActive = async (teacherId, currentStatus) => {
    try {
      const newStatus = currentStatus === "active" ? "inactive" : "active";
      const resp = await axios.patch(`${baseApi}/teacher/status/${teacherId}`, {
        status: newStatus,
      });
      if (resp.data.success) {
        setMessage(resp.data.message);
        setMessageType("success");
        setTeachers((prev) =>
          prev.map((t) =>
            t._id === teacherId ? { ...t, status: newStatus } : t
          )
        );
      }
    } catch (error) {
      console.error(error);
      setMessage("Failed to update status");
      setMessageType("error");
    }
  };

  const handleSearch = (e) => {
    setParams((prev) => ({ ...prev, search: e.target.value || "" }));
  };

  return (
    <Box sx={{ height: "100%", paddingTop: "30px", paddingBottom: "60px" }}>
      {message && (
        <MessageSnackbar
          message={message}
          type={messageType}
          handleClose={handleMessageClose}
        />
      )}
      <Typography
        variant="h2"
        sx={{ textAlign: "center", fontWeight: 400, mb: 2 }}
      >
        Teacher Register
      </Typography>
      <Paper>
        <Box
          component="form"
          sx={{
            "& > :not(style)": { m: 1 },
            display: "flex",
            flexDirection: "column",
            width: "50vw",
            margin: "auto",
          }}
          noValidate
          autoComplete="off"
          onSubmit={Formik.handleSubmit}
        >
          <Typography
            variant="h4"
            sx={{ textAlign: "center", fontWeight: 400 }}
          >
            Add New Teacher
          </Typography>

          <TextField type="file" inputRef={fileInputRef} onChange={addImage} />
          {imageUrl && (
            <CardMedia
              component="img"
              height="240px"
              image={imageUrl}
              alt="Uploaded"
            />
          )}

          <TextField
            name="name"
            label="Name"
            onChange={Formik.handleChange}
            value={Formik.values.name}
            onBlur={Formik.handleBlur}
          />
          {Formik.errors.name && Formik.touched.name && (
            <p style={{ color: "red" }}>{Formik.errors.name}</p>
          )}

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

          <TextField
            name="age"
            label="Age"
            onChange={Formik.handleChange}
            value={Formik.values.age}
            onBlur={Formik.handleBlur}
          />
          {Formik.errors.age && Formik.touched.age && (
            <p style={{ color: "red" }}>{Formik.errors.age}</p>
          )}

          <FormControl>
            <InputLabel id="gender-select-label">Gender</InputLabel>
            <Select
              labelId="gender-select-label"
              id="gender-select"
              value={Formik.values.gender}
              name="gender"
              onChange={Formik.handleChange}
            >
              <MenuItem value={"Male"}>Male</MenuItem>
              <MenuItem value={"Female"}>Female</MenuItem>
              <MenuItem value={"Other"}>Other</MenuItem>
            </Select>
          </FormControl>
          {Formik.errors.gender && Formik.touched.gender && (
            <p style={{ color: "red" }}>{Formik.errors.gender}</p>
          )}

          <TextField
            name="qualification"
            label="Qualification"
            onChange={Formik.handleChange}
            value={Formik.values.qualification}
            onBlur={Formik.handleBlur}
          />
          {Formik.errors.qualification && Formik.touched.qualification && (
            <p style={{ color: "red" }}>{Formik.errors.qualification}</p>
          )}

          <FormControl>
            <InputLabel id="subjects-multi-select-label">Subjects</InputLabel>
            <Select
              labelId="subjects-multi-select-label"
              id="subjects-multi-select"
              multiple
              value={Formik.values.subjects || []}
              label="Subjects"
              onChange={(e) =>
                Formik.setFieldValue(
                  "subjects",
                  typeof e.target.value === "string"
                    ? e.target.value.split(",")
                    : e.target.value
                )
              }
              renderValue={(selected) => (
                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                  {selected.map((id) => {
                    const subj = subjects.find((s) => s._id === id);
                    return (
                      <Chip
                        key={id}
                        size="small"
                        label={
                          subj
                            ? `${subj.subject_name} (${subj.subject_codename})`
                            : id
                        }
                      />
                    );
                  })}
                </Box>
              )}
              sx={{ minWidth: 240 }}
            >
              {subjects.map((s) => (
                <MenuItem key={s._id} value={s._id}>
                  {s.subject_name} ({s.subject_codename})
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl>
            <InputLabel id="proxy-select-label">Proxy Teacher</InputLabel>
            <Select
              labelId="proxy-select-label"
              id="proxy-select"
              value={Formik.values.proxy_teacher || ""}
              name="proxy_teacher"
              onChange={Formik.handleChange}
            >
              <MenuItem value="">None</MenuItem>
              {proxyOptions
                .filter((t) => t.status === "inactive")
                .map((teacher) => (
                  <MenuItem key={teacher._id} value={teacher._id}>
                    {teacher.name} - ({teacher.email})
                  </MenuItem>
                ))}
            </Select>
          </FormControl>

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

          <TextField
            type="password"
            name="confirm_password"
            label="Confirm Password"
            onChange={Formik.handleChange}
            value={Formik.values.confirm_password}
            onBlur={Formik.handleBlur}
          />
          {Formik.errors.confirm_password &&
            Formik.touched.confirm_password && (
              <p style={{ color: "red" }}>{Formik.errors.confirm_password}</p>
            )}

          <Button type="submit" variant="contained">
            Submit
          </Button>
        </Box>
      </Paper>
      <Box sx={{ marginTop: "40px" }}>
        <TextField
          label="Search"
          value={params.search || ""}
          onChange={handleSearch}
        />
      </Box>

      <Box
        sx={{ display: "flex", justifyContent: "center", marginTop: "40px" }}
      >
        <TableContainer component={Paper}>
          <Table sx={{ minWidth: 650 }}>
            <TableHead>
              <TableRow>
                <TableCell>Image</TableCell>
                <TableCell>Name</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Age</TableCell>
                <TableCell>Gender</TableCell>
                <TableCell>Qualification</TableCell>
                <TableCell>Subjects</TableCell>
                <TableCell>Proxy Teacher</TableCell>
                <TableCell>Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {teachers.map((teacher) => (
                <TableRow key={teacher._id}>
                  <TableCell>
                    <CardMedia
                      component="img"
                      height="40"
                      image={
                        "/images/uploaded/teacher/" + teacher.teacher_image
                      }
                      alt={teacher.name}
                    />
                  </TableCell>
                  <TableCell>{teacher.name}</TableCell>
                  <TableCell>{teacher.email}</TableCell>
                  <TableCell>{teacher.age}</TableCell>
                  <TableCell>{teacher.gender}</TableCell>
                  <TableCell>{teacher.qualification}</TableCell>
                  <TableCell>
                    {teacher.subjects
                      ?.map((subject) => subject.subject_name)
                      .join(", ") || "-"}
                  </TableCell>
                  <TableCell>{teacher.proxy_teacher?.email || "-"}</TableCell>
                  <TableCell>
                    <Button
                      variant="contained"
                      color={teacher.status === "active" ? "success" : "error"}
                      onClick={() => handleActive(teacher._id, teacher.status)}
                      sx={{ marginRight: 1 }}
                    >
                      {teacher.status === "active" ? "Active" : "Inactive"}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
    </Box>
  );
}
