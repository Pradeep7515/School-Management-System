import * as React from "react";
import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";
import { useFormik } from "formik";
import Button from "@mui/material/Button";
import CardMedia from "@mui/material/CardMedia";
import Typography from "@mui/material/Typography";
import axios from "axios";
import {
  studentEditSchema,
  studentSchema,
} from "../../../yupSchema/studentSchema";
import MessageSnackbar from "../../../basc utility components/snackbar/MessageSnackbar";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import { baseApi } from "../../../environment.js";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import CardActionArea from "@mui/material/CardActionArea";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";

export default function Students() {
  const [edit, setEdit] = React.useState(false);
  const [editId, setEditId] = React.useState(null);
  const [classes, setClasses] = React.useState([]);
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

  const handleDelete = (id) => {
    if (confirm("Are you sure you want to delete this student?")) {
      axios
        .delete(`${baseApi}/student/delete/${id}`)
        .then((resp) => {
          console.log(resp);
          setMessage(resp.data.message);
          setMessageType("success");
        })
        .catch((err) => {
          console.log(err);
          setMessage(err.response.data.message);
          setMessageType("error");
        });
    }
  };

  const cancelEdit = () => {
    setEdit(false);
    setEditId(null);
    Formik.resetForm();
    // handleClearFile();
  };

  const handleEdit = (id) => {
    setEdit(true);
    setEditId(id);
    const filteredStudent = students.filter((x) => x.id === id);
    console.log("filtered Student", filteredStudent);
    Formik.setFieldValue("email", filteredStudent[0].email);
    // Formik.setFieldValue("name", filteredStudent.name);
    // Formik.setFieldValue("student_class", filteredStudent.student_class._id);
    // Formik.setFieldValue("age", filteredStudent.age);
    // Formik.setFieldValue("gender", filteredStudent.gender);
    // Formik.setFieldValue("guardian", filteredStudent.guardian);
    // Formik.setFieldValue("guardian_phone", filteredStudent.guardian_phone);
    // Formik.setFieldValue("password", filteredStudent.password);
    // Formik.setFieldValue("confirm_password", filteredStudent.confirm_password);
  };
  const initialValues = {
    email: "",
    name: "",
    student_class: "",
    age: "",
    gender: "",
    guardian: "",
    guardian_phone: "",
    password: "",
    confirm_password: "",
  };
  const Formik = useFormik({
    initialValues,
    validationSchema: edit ? studentEditSchema : studentSchema,
    onSubmit: (values) => {
      console.log("register submit values", values);
      if (edit) {
        const fd = new FormData();
        fd.append("email", values.email);
        fd.append("name", values.name);
        fd.append("student_class", values.student_class);
        fd.append("age", values.age);
        fd.append("gender", values.gender);
        fd.append("guardian", values.guardian);
        fd.append("guardian_phone", values.guardian_phone);

        if (file) {
          fd.append("image", file, file.name);
        }
        if (values.password) {
          fd.append("password", values.password);
        }
        axios
          .patch(`${baseApi}/student/update/${editId}`, fd)
          .then((resp) => {
            console.log("student register response", resp);
            setMessage(resp.data.message);
            setMessageType("success");
            Formik.resetForm();
            handleClearFile();
          })
          .catch((e) => {
            const backendMessage = e.response?.data?.message || e.message;
            setMessage("Error creating student: " + backendMessage);
            setMessageType("error");
            console.error("Error", e);
          });
      } else {
        if (file) {
          console.log("register submit values", values);
          const fd = new FormData();
          fd.append("image", file, file.name);
          fd.append("email", values.email);
          fd.append("name", values.name);
          fd.append("student_class", values.student_class);
          fd.append("age", values.age);
          fd.append("gender", values.gender);
          fd.append("guardian", values.guardian);
          fd.append("guardian_phone", values.guardian_phone);
          fd.append("password", values.password);

          axios
            .post(`${baseApi}/student/register`, fd)
            .then((resp) => {
              console.log("student register response", resp);
              setMessage(resp.data.message);
              setMessageType("success");
              Formik.resetForm();
              handleClearFile();
            })
            .catch((e) => {
              const backendMessage = e.response?.data?.message || e.message;
              setMessage("Error creating student: " + backendMessage);
              setMessageType("error");
              console.error("Error", e);
            });
        } else {
          setMessage("Please Add School Image");
          setMessageType("error");
        }
      }
    },
  });

  const [message, setMessage] = React.useState("");
  const [messageType, setMessageType] = React.useState("success");

  const handleMessageClose = () => {
    setMessage("");
  };

  // fetch class data
  const fetchClasses = async () => {
    try {
      const resp = await axios.get(`${baseApi}/class/all`).then((resp) => {
        setClasses(resp.data.data);
      });
    } catch (error) {
      console.log(error);
    }
  };
  const [params, setParams] = React.useState({});
  const handleClass = (e) => {
    setParams((prevParams) => ({
      ...prevParams,
      student_class: e.target.value || "",
    }));
  };
  const handleSearch = (e) => {
    setParams((prevParams) => ({
      ...prevParams,
      search: e.target.value || "",
    }));
  };

  const [students, setStudents] = React.useState([]);

  const fetchStudents = () => {
    axios
      .get(`${baseApi}/student/all`, { params })
      .then((resp) => {
        setStudents(resp.data.data);
      })
      .catch((error) => {
        console.log(error);
      });
  };

  React.useEffect(() => {
    fetchClasses();
  }, []);

  React.useEffect(() => {
    fetchStudents();
  }, [message, params]);

  return (
    <>
      <Box
        component={"div"}
        sx={{
          height: "100%",
          paddingTop: "60px",
          paddingBottom: "60px",
        }}
      >
        {message && (
          <MessageSnackbar
            message={message}
            type={messageType}
            handleClose={handleMessageClose}
          />
        )}
        <Typography
          variant="h2"
          sx={{ textAlign: "center", fontWeight: "400" }}
        >
          Student Register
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
            background: "#fff",
          }}
          noValidate
          autoComplete="off"
          onSubmit={Formik.handleSubmit}
        >
          {edit ? (
            <Typography
              variant="h4"
              sx={{ textAlign: "center", fontWeight: "400" }}
            >
              EditStudent
            </Typography>
          ) : (
            <Typography
              variant="h4"
              sx={{ textAlign: "center", fontWeight: "400" }}
            >
              Add New Student
            </Typography>
          )}

          <Typography sx={{ textAlign: "left", fontWeight: "400" }}>
            Add Student Picture
          </Typography>
          <TextField
            // helperText="Please enter your name"
            type="file"
            inputRef={fileInputRef}
            onChange={(e) => {
              addImage(e);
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
            // helperText="Please enter your name"
            name="name"
            label="Name"
            onChange={Formik.handleChange}
            value={Formik.values.name}
            onBlur={Formik.handleBlur}
          />
          {Formik.errors.name && Formik.touched.name ? (
            <p style={{ color: "red", textTransform: "capitalize" }}>
              {Formik.errors.name}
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

          <FormControl fullWidth>
            <InputLabel id="demo-simple-select-label">Student Class</InputLabel>
            <Select
              labelId="demo-simple-select-label"
              id="demo-simple-select"
              value={Formik.values.student_class}
              label="Student Class"
              name="student_class"
              onChange={Formik.handleChange}
            >
              {classes &&
                classes.map((x) => {
                  return (
                    <MenuItem key={x.id} value={x._id}>
                      {x.class_text} ({x.class_num})
                    </MenuItem>
                  );
                })}
            </Select>
          </FormControl>

          {Formik.errors.student_class && Formik.touched.student_class ? (
            <p style={{ color: "red", textTransform: "capitalize" }}>
              {Formik.errors.student_class}
            </p>
          ) : null}

          <TextField
            // helperText="Please enter your name"
            name="age"
            label="Age"
            onChange={Formik.handleChange}
            value={Formik.values.age}
            onBlur={Formik.handleBlur}
          />
          {Formik.errors.age && Formik.touched.age ? (
            <p style={{ color: "red", textTransform: "capitalize" }}>
              {Formik.errors.age}
            </p>
          ) : null}

          <FormControl fullWidth>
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

          {Formik.errors.gender && Formik.touched.gender ? (
            <p style={{ color: "red", textTransform: "capitalize" }}>
              {Formik.errors.gender}
            </p>
          ) : null}

          <TextField
            name="guardian"
            label="Guardian Name"
            onChange={Formik.handleChange}
            value={Formik.values.guardian}
            onBlur={Formik.handleBlur}
          />
          {Formik.errors.guardian && Formik.touched.guardian ? (
            <p style={{ color: "red", textTransform: "capitalize" }}>
              {Formik.errors.guardian}
            </p>
          ) : null}

          <TextField
            name="guardian_phone"
            label="Guardian Phone"
            onChange={Formik.handleChange}
            value={Formik.values.guardian_phone}
            onBlur={Formik.handleBlur}
          />
          {Formik.errors.guardian_phone && Formik.touched.guardian_phone ? (
            <p style={{ color: "red", textTransform: "capitalize" }}>
              {Formik.errors.guardian_phone}
            </p>
          ) : null}
          <TextField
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
            type="password"
            name="confirm_password"
            label="Confirm Password"
            onChange={Formik.handleChange}
            value={Formik.values.confirm_password}
            onBlur={Formik.handleBlur}
          />
          {Formik.errors.confirm_password && Formik.touched.confirm_password ? (
            <p style={{ color: "red", textTransform: "capitalize" }}>
              {Formik.errors.confirm_password}
            </p>
          ) : null}

          <Button type="submit" variant="contained">
            Submit
          </Button>
          {edit && (
            <Button
              onClick={cancelEdit}
              sx={{ width: "120px" }}
              variant="outlined"
              type="button"
            >
              Cancel
            </Button>
          )}
        </Box>

        <Box
          component={"div"}
          sx={{
            display: "flex",
            flexDirection: "row",
            justifyContent: "center",
            marginTop: "40px",
          }}
        >
          <TextField
            label="Search"
            value={params.search ? params.search : ""}
            onChange={(e) => handleSearch(e)}
          />

          <FormControl sx={{ width: "180px", ml: "10px" }}>
            <InputLabel id="demo-simple-select-label">Student Class</InputLabel>
            <Select
              label="Student Class"
              value={params.student_class ? params.student_class : ""}
              onChange={(e) => {
                handleClass(e);
              }}
            >
              <MenuItem value="">Select class</MenuItem>
              {classes &&
                classes.map((x) => {
                  return (
                    <MenuItem key={x.id} value={x._id}>
                      {x.class_text} ({x.class_num})
                    </MenuItem>
                  );
                })}
            </Select>
          </FormControl>
        </Box>
        <Box
          component={"div"}
          sx={{
            display: "flex",
            flexDirection: "row",
            justifyContent: "center",
            marginTop: "40px",
          }}
        >
          {students &&
            students.map((student) => {
              return (
                <Card
                  key={student._id}
                  sx={{ maxWidth: 345, marginRight: "10px" }}
                >
                  <CardActionArea>
                    <CardMedia
                      component="img"
                      height="340"
                      image={
                        "/images/uploaded/student/" + student.student_image
                      }
                      alt="green iguana"
                    />
                    <CardContent>
                      <Typography variant="h5" component="div">
                        <span style={{ fontWeight: "700" }}>Name:</span>
                        {student.name}
                      </Typography>
                      <Typography variant="h5" component="div">
                        <span style={{ fontWeight: "700" }}>Email:</span>
                        {student.email}
                      </Typography>
                      <Typography variant="h5" component="div">
                        <span style={{ fontWeight: "700" }}>
                          Student Class:
                        </span>
                        {student.student_class.class_text}
                      </Typography>
                      <Typography variant="h5" component="div">
                        <span style={{ fontWeight: "700" }}>Age:</span>
                        {student.age}
                      </Typography>
                      <Typography variant="h5" component="div">
                        <span style={{ fontWeight: "700" }}>Gender:</span>
                        {student.gender}
                      </Typography>
                      <Typography variant="h5" component="div">
                        <span style={{ fontWeight: "700" }}>Guardian:</span>
                        {student.guardian}
                      </Typography>
                      <Typography variant="h5" component="div">
                        <span style={{ fontWeight: "700" }}>
                          Guardian Phone:
                        </span>
                        {student.guardian_phone}
                      </Typography>
                    </CardContent>
                  </CardActionArea>
                  <Button onClick={() => handleEdit(student._id)}>
                    <EditIcon sx={{ marginLeft: "10px" }} />
                  </Button>
                  <Button onClick={() => handleDelete(student._id)}>
                    <DeleteIcon sx={{ color: "red" }} />
                  </Button>
                </Card>
              );
            })}
        </Box>
      </Box>
    </>
  );
}
