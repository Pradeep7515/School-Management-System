import * as React from "react";
import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid";
import TextField from "@mui/material/TextField";
import { useFormik } from "formik";
import Button from "@mui/material/Button";
import CardMedia from "@mui/material/CardMedia";
import Typography from "@mui/material/Typography";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import CardActionArea from "@mui/material/CardActionArea";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import axios from "axios";
import MessageSnackbar from "../../../basc utility components/snackbar/MessageSnackbar";
import { baseApi } from "../../../environment.js";
import { AuthContext } from "../../../context/AuthContext.jsx";
import {
  guardianSchema,
  studentSchema,
  studentEditSchema,
} from "../../../yupSchema/studentSchema.js";

export default function Students() {
  const { user } = React.useContext(AuthContext);
  const [edit, setEdit] = React.useState(false);
  const [editId, setEditId] = React.useState(null);
  const [classes, setClasses] = React.useState([]);
  const [standards, setStandards] = React.useState([]);
  const [students, setStudents] = React.useState([]);
  const [file, setFile] = React.useState(null);
  const [imageUrl, setImageUrl] = React.useState(null);
  const [guardians, setGuardians] = React.useState([
    { name: "", email: "", relation: "" },
  ]);
  const fileInputRef = React.useRef(null);
  const [message, setMessage] = React.useState("");
  const [messageType, setMessageType] = React.useState("success");
  const [params, setParams] = React.useState({});

  const addImage = (e) => {
    const file = e.target.files[0];
    setImageUrl(URL.createObjectURL(file));
    setFile(file);
  };

  const handleClearFile = () => {
    if (fileInputRef.current) fileInputRef.current.value = "";
    setFile(null);
    setImageUrl(null);
  };

  const handleMessageClose = () => setMessage("");

  const cancelEdit = () => {
    setEdit(false);
    setEditId(null);
    formik.resetForm();
    handleClearFile();
    setGuardians([{ name: "", email: "", relation: "" }]);
  };

  const handleGuardianChange = (index, field, value) => {
    const newGuardians = [...guardians];
    newGuardians[index][field] = value;
    setGuardians(newGuardians);
  };

  const addGuardian = () =>
    setGuardians([...guardians, { name: "", email: "", relation: "" }]);
  const removeGuardian = (index) =>
    setGuardians(guardians.filter((_, i) => i !== index));

  const initialValues = {
    first_name: "",
    last_name: "",
    address: "",
    phone: "",
    dob: "",
    email: "",
    standard: "",
    student_class: "",
    age: "",
    gender: "",
    password: "",
    confirm_password: "",
  };

  const formik = useFormik({
    initialValues,
    validationSchema: edit ? studentEditSchema : studentSchema,
    onSubmit: (values) => {
      console.log("submit values", values);
      if (guardians.length === 0) {
        setMessage("At least one guardian is required");
        setMessageType("error");
        return;
      }

      const fd = new FormData();
      fd.append("first_name", values.first_name);
      fd.append("last_name", values.last_name);
      fd.append("address", values.address);
      fd.append("phone", values.phone);
      fd.append("dob", values.dob);
      fd.append("email", values.email);
      fd.append("standard", values.standard);
      fd.append("student_class", values.student_class);
      fd.append("age", values.age);
      fd.append("gender", values.gender);
      fd.append("guardians", JSON.stringify(guardians));
      if (file) fd.append("image", file, file.name);
      if (values.password) fd.append("password", values.password);

      if (edit) {
        axios
          .patch(`${baseApi}/student/update/${editId}`, fd)
          .then((resp) => {
            setMessage(resp.data.message);
            setMessageType("success");
            cancelEdit();
          })
          .catch((err) => {
            setMessage(err.response?.data?.message || err.message);
            setMessageType("error");
          });
      } else {
        if (!file) {
          setMessage("Please add student image");
          setMessageType("error");
          return;
        }
        axios
          .post(`${baseApi}/student/register`, fd)
          .then((resp) => {
            setMessage(resp.data.message);
            setMessageType("success");
            cancelEdit();
          })
          .catch((err) => {
            setMessage(err.response?.data?.message || err.message);
            setMessageType("error");
          });
      }
    },
  });

  const handleEdit = (id) => {
    setEdit(true);
    setEditId(id);

    const student = students.find((s) => s._id === id);
    if (!student) return;

    formik.setFieldValue("first_name", student.first_name);
    formik.setFieldValue("last_name", student.last_name);
    formik.setFieldValue("address", student.address);
    formik.setFieldValue("phone", student.phone);
    formik.setFieldValue("dob", student.dob);
    formik.setFieldValue("email", student.email);
    formik.setFieldValue("standard", student.standard?._id || "");
    formik.setFieldValue("student_class", student.student_class?._id || "");
    formik.setFieldValue("age", student.age);
    formik.setFieldValue("gender", student.gender);
    setGuardians(student.parent?.guardians || []);
    if (student.student_image) {
      setImageUrl(`/images/uploaded/student/${student.student_image}`);
    }
  };

  const handleDelete = (id) => {
    if (!confirm("Are you sure you want to delete this student?")) return;
    axios
      .delete(`${baseApi}/student/delete/${id}`)
      .then((resp) => {
        setMessage(resp.data.message);
        setMessageType("success");
      })
      .catch((err) => {
        setMessage(err.response?.data?.message || err.message);
        setMessageType("error");
      });
  };

  const fetchClasses = async () => {
    try {
      const resp = await axios.get(`${baseApi}/class/all`);
      setClasses(resp.data.data);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchStandards = async () => {
    try {
      const resp = await axios.get(`${baseApi}/standard/all`);
      setStandards(resp.data.data);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchStudents = () => {
    axios
      .get(`${baseApi}/student/all`, { params })
      .then((resp) => setStudents(resp.data.data))
      .catch((err) => console.error(err));
  };
  const handleStatusChange = (id, newStatus) => {
    axios
      .patch(`${baseApi}/student/status/${id}`, { status: newStatus })
      .then((resp) => {
        setMessage(resp.data.message);
        setMessageType("success");
        fetchStudents(); // refresh list
      })
      .catch((err) => {
        setMessage(err.response?.data?.message || err.message);
        setMessageType("error");
      });
  };

  React.useEffect(() => {
    fetchClasses();
    fetchStandards();
  }, []);

  React.useEffect(() => {
    fetchStudents();
  }, [message, params]);

  const handleClass = (e) =>
    setParams((prev) => ({ ...prev, student_class: e.target.value || "" }));
  const handleSearch = (e) =>
    setParams((prev) => ({ ...prev, search: e.target.value || "" }));

  return (
    <Box sx={{ height: "100%", paddingTop: "60px", paddingBottom: "60px" }}>
      {message && (
        <MessageSnackbar
          message={message}
          type={messageType}
          handleClose={handleMessageClose}
        />
      )}

      {user?.role?.toLowerCase() === "clerk" && (
        <>
          <Typography
            variant="h2"
            sx={{ textAlign: "center", fontWeight: 400 }}
          >
            {edit ? "Edit Student" : "Add New Student"}
          </Typography>

          <Box
            component="form"
            sx={{
              "& > :not(style)": { m: 1 },
              display: "flex",
              flexDirection: "column",
              width: "50vw",
              minHeight: "230px",
              margin: "auto",
              p: 2,
            }}
            noValidate
            autoComplete="off"
            onSubmit={formik.handleSubmit}
          >
            <TextField
              label="First Name"
              name="first_name"
              value={formik.values.first_name}
              onChange={formik.handleChange}
              error={
                formik.touched.first_name && Boolean(formik.errors.first_name)
              }
              helperText={formik.touched.first_name && formik.errors.first_name}
            />
            <TextField
              label="Last Name"
              name="last_name"
              value={formik.values.last_name}
              onChange={formik.handleChange}
              error={
                formik.touched.last_name && Boolean(formik.errors.last_name)
              }
              helperText={formik.touched.last_name && formik.errors.last_name}
            />
            <TextField
              label="Email"
              name="email"
              value={formik.values.email}
              onChange={formik.handleChange}
              error={formik.touched.email && Boolean(formik.errors.email)}
              helperText={formik.touched.email && formik.errors.email}
            />
            <TextField
              label="Date of Birth"
              name="dob"
              type="date"
              value={formik.values.dob}
              onChange={formik.handleChange}
              error={formik.touched.dob && Boolean(formik.errors.dob)}
              helperText={formik.touched.dob && formik.errors.dob}
              InputLabelProps={{
                shrink: true,
              }}
            />

            <TextField
              label="Address"
              name="address"
              value={formik.values.address}
              onChange={formik.handleChange}
              error={formik.touched.address && Boolean(formik.errors.address)}
              helperText={formik.touched.address && formik.errors.address}
            />
            <TextField
              label="Phone"
              name="phone"
              value={formik.values.phone}
              onChange={formik.handleChange}
              error={formik.touched.phone && Boolean(formik.errors.phone)}
              helperText={formik.touched.phone && formik.errors.phone}
            />
            <FormControl>
              <InputLabel>Standard</InputLabel>
              <Select
                name="standard"
                value={formik.values.standard}
                onChange={formik.handleChange}
              >
                <MenuItem value="">Select standard</MenuItem>
                {standards.map((std) => (
                  <MenuItem key={std._id} value={std._id}>
                    {std.standard}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl>
              <InputLabel>Student Class</InputLabel>
              <Select
                name="student_class"
                value={formik.values.student_class}
                onChange={formik.handleChange}
              >
                <MenuItem value="">Select class</MenuItem>
                {classes.map((cls) => {
                  const studentCount = students.filter(
                    (s) => s.student_class?._id === cls._id
                  ).length;
                  const isFull = studentCount >= 2;
                  return (
                    <MenuItem key={cls._id} value={cls._id} disabled={isFull}>
                      {cls.class_text} ({cls.class_num}){" "}
                      {isFull ? " (Full)" : ""}
                    </MenuItem>
                  );
                })}
              </Select>
            </FormControl>
            <TextField
              label="Age"
              name="age"
              value={formik.values.age}
              onChange={formik.handleChange}
            />
            <FormControl fullWidth>
              <InputLabel id="demo-simple-select-label">Gender</InputLabel>
              <Select
                labelId="demo-simple-select-label"
                id="demo-simple-select"
                value={formik.values.gender}
                label="Gender"
                name="gender"
                onChange={formik.handleChange}
              >
                <MenuItem value={"Male"}>Male</MenuItem>
                <MenuItem value={"Female"}>Female</MenuItem>
                <MenuItem value={"Other"}>Other</MenuItem>
              </Select>
            </FormControl>
            <Box>
              {guardians.map((g, i) => (
                <Box key={i} sx={{ display: "flex", gap: 1, mb: 1 }}>
                  <TextField
                    label="Guardian Name"
                    value={g.name}
                    onChange={(e) =>
                      handleGuardianChange(i, "name", e.target.value)
                    }
                  />
                  <TextField
                    label="Guardian Email"
                    value={g.email}
                    onChange={(e) =>
                      handleGuardianChange(i, "email", e.target.value)
                    }
                  />
                  <TextField
                    label="Relation"
                    value={g.relation}
                    onChange={(e) =>
                      handleGuardianChange(i, "relation", e.target.value)
                    }
                  />
                  {i > 0 && (
                    <Button
                      variant="outlined"
                      onClick={() => removeGuardian(i)}
                    >
                      Remove
                    </Button>
                  )}
                </Box>
              ))}
              <Button variant="outlined" onClick={addGuardian}>
                Add Guardian
              </Button>
            </Box>
            <TextField
              label="Password"
              name="password"
              type="password"
              value={formik.values.password}
              onChange={formik.handleChange}
            />
            <TextField
              label="Confirm Password"
              name="confirm_password"
              type="password"
              value={formik.values.confirm_password}
              onChange={formik.handleChange}
            />
            <input type="file" ref={fileInputRef} onChange={addImage} />
            {imageUrl && (
              <img
                src={imageUrl}
                alt="preview"
                style={{ width: "100px", height: "100px" }}
              />
            )}
            <Box sx={{ display: "flex", justifyContent: "space-between" }}>
              <Button type="submit" variant="contained">
                {edit ? "Update" : "Register"}
              </Button>
              {edit && (
                <Button variant="outlined" onClick={cancelEdit}>
                  Cancel
                </Button>
              )}
            </Box>
          </Box>
        </>
      )}

      <Typography
        variant="h2"
        sx={{ textAlign: "center", fontWeight: 400, mt: 4 }}
      >
        All Students Details
      </Typography>

      <Box sx={{ display: "flex", justifyContent: "center", mt: 3 }}>
        <TextField
          label="Search"
          value={params.search || ""}
          onChange={handleSearch}
        />
        <FormControl sx={{ width: 180, ml: 1 }}>
          <InputLabel>Student Class</InputLabel>
          <Select value={params.student_class || ""} onChange={handleClass}>
            <MenuItem value="">Select class</MenuItem>
            {classes.map((cls) => (
              <MenuItem key={cls._id} value={cls._id}>
                {cls.class_text} ({cls.class_num})
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      <Grid container spacing={2} sx={{ mt: 3 }}>
        {students.map((student) => (
          <Grid item xs={12} sm={6} md={3} key={student._id}>
            <Card
              sx={{
                height: "100%",
                width: "100%",
                borderRadius: 3, // Rounded corners
                boxShadow: 3, // Shadow
                transition: "transform 0.3s, box-shadow 0.3s", // Smooth hover
                "&:hover": {
                  transform: "translateY(-5px)", // Lift on hover
                  boxShadow: 6, // Stronger shadow on hover
                },
              }}
            >
              <CardActionArea>
                <CardMedia
                  component="img"
                  height="220"
                  image={`/images/uploaded/student/${student.student_image}`}
                  alt={student.first_name + " " + student.last_name}
                />
                <CardContent>
                  <Typography>
                    <b>Student ID:</b> {student.student_id}
                  </Typography>
                  <Typography>
                    <b>Name:</b> {student.first_name} {student.last_name}
                  </Typography>
                  <Typography>
                    <b>Email:</b> {student.email}
                  </Typography>
                  <Typography>
                    <b>Phone:</b> {student.phone}
                  </Typography>
                  <Typography>
                    <b>DOB:</b> {student.dob.split("T")[0]}
                  </Typography>
                  <Typography>
                    <b>Class:</b> {student.student_class?.class_text}
                  </Typography>
                  <Typography>
                    <b>Age:</b> {student.age}
                  </Typography>
                  <Typography>
                    <b>Gender:</b> {student.gender}
                  </Typography>
                  {student.parent?.guardians?.map((g, i) => (
                    <Typography key={i}>
                      <b>Guardian:</b> {g.name} ({g.relation}) - {g.email}
                    </Typography>
                  ))}
                  {user?.role?.toLowerCase() === "clerk" && (
                    <FormControl sx={{ mt: 1, minWidth: 120 }}>
                      <Select
                        value={student.status}
                        onChange={(e) =>
                          handleStatusChange(student._id, e.target.value)
                        }
                      >
                        <MenuItem value="active">Active</MenuItem>
                        <MenuItem value="inactive">Inactive</MenuItem>
                        <MenuItem value="suspended">Suspended</MenuItem>
                      </Select>
                    </FormControl>
                  )}
                </CardContent>
              </CardActionArea>
              {user?.role?.toLowerCase() === "clerk" && (
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    p: 1,
                  }}
                >
                  <Button onClick={() => handleEdit(student._id)}>
                    <EditIcon />
                  </Button>
                  <Button onClick={() => handleDelete(student._id)}>
                    <DeleteIcon sx={{ color: "red" }} />
                  </Button>
                </Box>
              )}
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}
