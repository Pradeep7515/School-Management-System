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
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import CardActionArea from "@mui/material/CardActionArea";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";

export default function Teachers() {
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
    if (confirm("Are you sure you want to delete this teacher?")) {
      axios
        .delete(`${baseApi}/teacher/delete/${id}`)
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

  // const handleEdit = (id) => {
  //   setEdit(true);
  //   setEditId(id);
  //   const filteredteacher = teachers.filter((x) => x.id === id);
  //   console.log("filtered teacher", filteredteacher);
  //   Formik.setFieldValue("email", filteredteacher[0].email);
  //   Formik.setFieldValue("name", filteredteacher[0].name);
  //   Formik.setFieldValue("age", filteredteacher[0].age);
  //   Formik.setFieldValue("gender", filteredteacher[0].gender);
  //   Formik.setFieldValue("qualification", filteredteacher[0].qualification);
  // };

  const handleEdit = (id) => {
    setEdit(true);
    setEditId(id);

    const filteredteacher = teachers.filter((x) => x._id === id); // ✅ use _id
    if (filteredteacher.length === 0) {
      console.error("No teacher found with id", id);
      return;
    }

    const teacher = filteredteacher[0];

    Formik.setFieldValue("email", teacher.email);
    Formik.setFieldValue("name", teacher.name);
    Formik.setFieldValue("age", teacher.age);
    Formik.setFieldValue("gender", teacher.gender);
    Formik.setFieldValue("qualification", teacher.qualification);
  };
  const initialValues = {
    name: "",
    email: "",
    age: "",
    qualification: "",
    gender: "",
    password: "",
    confirm_password: "",
  };
  const Formik = useFormik({
    initialValues,
    validationSchema: edit ? teacherEditSchema : teacherSchema,
    onSubmit: (values) => {
      console.log("register submit values", values);
      if (edit) {
        const fd = new FormData();
        fd.append("email", values.email);
        fd.append("name", values.name);
        fd.append("age", values.age);
        fd.append("qualification", values.qualification);
        fd.append("gender", values.gender);

        if (file) {
          fd.append("image", file, file.name);
        }
        if (values.password) {
          fd.append("password", values.password);
        }
        axios
          .patch(`${baseApi}/teacher/update/${editId}`, fd)
          .then((resp) => {
            console.log("teacher register response", resp);
            setMessage(resp.data.message);
            setMessageType("success");
            Formik.resetForm();
            handleClearFile();
          })
          .catch((e) => {
            const backendMessage = e.response?.data?.message || e.message;
            setMessage("Error creating teacher: " + backendMessage);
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
          fd.append("age", values.age);
          fd.append("qualification", values.qualification);
          fd.append("gender", values.gender);
          fd.append("password", values.password);
          axios
            .post(`${baseApi}/teacher/register`, fd)
            .then((resp) => {
              console.log("teacher register response", resp);
              setMessage(resp.data.message);
              setMessageType("success");
              Formik.resetForm();
              handleClearFile();
            })
            .catch((e) => {
              const backendMessage = e.response?.data?.message || e.message;
              setMessage("Error creating teacher: " + backendMessage);
              setMessageType("error");
              console.error("Error", e);
            });
        } else {
          setMessage("Please Add Teacher Image");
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
      teacher_class: e.target.value || "",
    }));
  };
  const handleSearch = (e) => {
    setParams((prevParams) => ({
      ...prevParams,
      search: e.target.value || "",
    }));
  };

  const [teachers, setteachers] = React.useState([]);

  const fetchteachers = () => {
    axios
      .get(`${baseApi}/teacher/all`, { params })
      .then((resp) => {
        setteachers(resp.data.data);
      })
      .catch((error) => {
        console.log(error);
      });
  };

  React.useEffect(() => {
    fetchClasses();
  }, []);

  React.useEffect(() => {
    fetchteachers();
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
          Teacher Register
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
              Edit Teacher
            </Typography>
          ) : (
            <Typography
              variant="h4"
              sx={{ textAlign: "center", fontWeight: "400" }}
            >
              Add New Teacher
            </Typography>
          )}

          <Typography sx={{ textAlign: "left", fontWeight: "400" }}>
            Add Teacher Picture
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

          <TextField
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
            name="qualification"
            label="Qualification"
            onChange={Formik.handleChange}
            value={Formik.values.qualification}
            onBlur={Formik.handleBlur}
          />
          {Formik.errors.qualification && Formik.touched.qualification ? (
            <p style={{ color: "red", textTransform: "capitalize" }}>
              {Formik.errors.qualification}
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
            <InputLabel id="demo-simple-select-label">teacher Class</InputLabel>
            <Select
              label="teacher Class"
              value={params.teacher_class ? params.teacher_class : ""}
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
          {teachers &&
            teachers.map((teacher) => {
              return (
                <Card
                  key={teacher._id}
                  sx={{ maxWidth: 345, marginRight: "10px" }}
                >
                  <CardActionArea>
                    <CardMedia
                      component="img"
                      height="340"
                      image={
                        "/images/uploaded/teacher/" + teacher.teacher_image
                      }
                      alt="green iguana"
                    />
                    <CardContent>
                      <Typography variant="h5" component="div">
                        <span style={{ fontWeight: "700" }}>Name:</span>
                        {teacher.name}
                      </Typography>
                      <Typography variant="h5" component="div">
                        <span style={{ fontWeight: "700" }}>Email:</span>
                        {teacher.email}
                      </Typography>

                      <Typography variant="h5" component="div">
                        <span style={{ fontWeight: "700" }}>Age:</span>
                        {teacher.age}
                      </Typography>
                      <Typography variant="h5" component="div">
                        <span style={{ fontWeight: "700" }}>Gender:</span>
                        {teacher.gender}
                      </Typography>
                      <Typography variant="h5" component="div">
                        <span style={{ fontWeight: "700" }}>
                          Qualification:
                        </span>
                        {teacher.qualification}
                      </Typography>
                    </CardContent>
                  </CardActionArea>
                  <Button onClick={() => handleEdit(teacher._id)}>
                    <EditIcon sx={{ marginLeft: "10px" }} />
                  </Button>
                  <Button onClick={() => handleDelete(teacher._id)}>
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
