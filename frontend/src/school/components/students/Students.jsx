import * as React from "react";
import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";
import { useFormik } from "formik";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import TablePagination from "@mui/material/TablePagination";
import axios from "axios";
import MessageSnackbar from "../../../basc utility components/snackbar/MessageSnackbar";
import { baseApi } from "../../../environment.js";
import { AuthContext } from "../../../context/AuthContext.jsx";
import {
  guardianSchema,
  studentSchema,
  studentEditSchema,
} from "../../../yupSchema/studentSchema.js";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Paper from "@mui/material/Paper";
import { Link } from "react-router-dom";
import Checkbox from "@mui/material/Checkbox";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { CircularProgress } from "@mui/material";

export default function Students() {
  const { user } = React.useContext(AuthContext);
  const [loading, setLoading] = React.useState(false);
  const [edit, setEdit] = React.useState(false);
  const [editId, setEditId] = React.useState(null);
  const [classes, setClasses] = React.useState([]);
  const [standards, setStandards] = React.useState([]);
  const [students, setStudents] = React.useState([]);
  const [selectedStudents, setSelectedStudents] = React.useState([]);
  const [file, setFile] = React.useState(null);
  const [imageUrl, setImageUrl] = React.useState(null);
  const [guardians, setGuardians] = React.useState([
    { name: "", email: "", relation: "" },
  ]);
  const fileInputRef = React.useRef(null);

  // Success and Error Message
  const [message, setMessage] = React.useState("");
  const [messageType, setMessageType] = React.useState("success");
  const handleMessageClose = () => setMessage("");

  // pagination
  const [params, setParams] = React.useState({
    search: "",
    student_class: "",
    page: 1,
    limit: 8,
  });
  const [meta, setMeta] = React.useState({
    total: 0,
    page: 1,
    limit: 8,
    totalPages: 1,
  });

  //image file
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

  // cancel edit
  const cancelEdit = () => {
    setEdit(false);
    setEditId(null);
    formik.resetForm();
    handleClearFile();
    setGuardians([{ name: "", email: "", relation: "" }]);
  };

  // handle guardian change
  const handleGuardianChange = (index, field, value) => {
    const newGuardians = [...guardians];
    newGuardians[index][field] = value;
    setGuardians(newGuardians);
  };

  const addGuardian = () =>
    setGuardians([...guardians, { name: "", email: "", relation: "" }]);
  const removeGuardian = (index) =>
    setGuardians(guardians.filter((_, i) => i !== index));

  // formik Registration and Edit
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
      setLoading(true);
      if (guardians.length === 0) {
        setMessage("At least one guardian is required");
        setMessageType("error");
        return;
      }

      const fd = new FormData();
      Object.entries(values).forEach(([k, v]) => fd.append(k, v));
      fd.append("guardians", JSON.stringify(guardians));
      if (file) fd.append("image", file, file.name);

      if (edit) {
        axios
          .patch(`${baseApi}/student/update/${editId}`, fd)
          .then((resp) => {
            setMessage(resp.data.message);
            setMessageType("success");
            cancelEdit();
            fetchStudents();
          })
          .catch((err) => {
            setMessage(err.response?.data?.message || err.message);
            setMessageType("error");
          })
          .finally(() => setLoading(false));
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
            fetchStudents();
          })
          .catch((err) => {
            setMessage(err.response?.data?.message || err.message);
            setMessageType("error");
          })
          .finally(() => setLoading(false));
      }
    },
  });

  // handle edit
  const handleEdit = (id) => {
    setEdit(true);
    setEditId(id);
    const student = students.find((s) => s._id === id);
    if (!student) return;

    // Set form values, extracting IDs from objects for standard and student_class
    Object.entries(student).forEach(([key, value]) => {
      if (formik.values.hasOwnProperty(key)) {
        if (key === "standard" && value && typeof value === "object") {
          formik.setFieldValue(key, value._id || "");
        } else if (
          key === "student_class" &&
          value &&
          typeof value === "object"
        ) {
          formik.setFieldValue(key, value._id || "");
        } else {
          formik.setFieldValue(key, value || "");
        }
      }
    });

    // Set guardians properly
    if (student.parent?.guardians && Array.isArray(student.parent.guardians)) {
      setGuardians(student.parent.guardians);
    } else {
      setGuardians([{ name: "", email: "", relation: "" }]);
    }

    if (student.student_image) {
      setImageUrl(`/images/uploaded/student/${student.student_image}`);
    }
  };

  // handle delete
  const handleDelete = (id) => {
    if (!confirm("Are you sure you want to delete this student?")) return;
    axios
      .delete(`${baseApi}/student/delete/${id}`)
      .then((resp) => {
        setMessage(resp.data.message);
        setMessageType("success");
        fetchStudents();
      })
      .catch((err) => {
        setMessage(err.response?.data?.message || err.message);
        setMessageType("error");
      })
      .finally(() => setLoading(false));
  };

  // fetch classes
  const fetchClasses = async () => {
    try {
      const resp = await axios.get(`${baseApi}/class/all`);
      setClasses(resp.data.data);
    } catch (error) {
      console.error(error);
    }
  };

  // fetch standards
  const fetchStandards = async () => {
    try {
      const resp = await axios.get(`${baseApi}/standard/all`);
      setStandards(resp.data.data);
    } catch (error) {
      console.error(error);
    }
  };

  // fetch students
  const fetchStudents = () => {
    axios
      .get(`${baseApi}/student/all`, { params })
      .then((resp) => {
        setStudents(resp.data.data);
        // console.log("Students", resp.data.data);
        if (resp.data.meta) setMeta(resp.data.meta);
      })
      .catch((err) => console.error(err));
  };

  React.useEffect(() => {
    fetchClasses();
    fetchStandards();
  }, []);

  React.useEffect(() => {
    fetchStudents();
  }, [params.page, params.limit, params.search, params.student_class]);

  // handle class filter

  const handleClass = (e) => {
    setLoading(true);
    setParams((prev) => ({
      ...prev,
      page: 1,
      student_class: e.target.value || "",
    }));
    setLoading(false);
  };

  // handle search
  const handleSearch = (e) => {
    setLoading(true);
    setParams((prev) => ({ ...prev, page: 1, search: e.target.value || "" }));
    setLoading(false);
  };

  // handle pagination
  const handleChangePage = (event, newPage) => {
    setParams((prev) => ({ ...prev, page: newPage + 1 }));
  };

  // handle rows per page
  const handleChangeRowsPerPage = (event) => {
    setParams((prev) => ({
      ...prev,
      page: 1,
      limit: parseInt(event.target.value, 10),
    }));
  };

  // Checkbox selection handler
  const handleCheckboxChange = (e, id) => {
    if (e.target.checked) {
      setSelectedStudents((prev) => [...prev, id]);
    } else {
      setSelectedStudents((prev) => prev.filter((sid) => sid !== id));
    }
  };

  // Generate PDF (1 centered ID card per A4 page)
  const handleDownloadPDF = async () => {
    setLoading(true);
    if (selectedStudents.length === 0) {
      setMessage("Please select at least one student to download ID card");
      setMessageType("error");
      return;
    }

    const selectedData = students.filter((s) =>
      selectedStudents.includes(s._id)
    );

    console.log("Selected students:", selectedData); // Debug log

    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "px",
      format: "a4",
    });
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();

    for (let i = 0; i < selectedData.length; i++) {
      const student = selectedData[i];
      console.log("Processing student:", student); // Debug log

      // Create a styled ID card
      const card = document.createElement("div");
      card.style.width = "350px";
      card.style.height = "210px";
      card.style.border = "1px solid #1976d2";
      card.style.borderRadius = "10px";
      card.style.fontFamily = "Arial, sans-serif";
      card.style.overflow = "hidden";
      card.style.background = "white";
      card.style.boxShadow = "0 3px 10px rgba(0,0,0,0.15)";
      card.style.display = "flex";
      card.style.flexDirection = "column";
      card.style.position = "absolute";
      card.style.left = "-9999px";

      // Header
      const header = document.createElement("div");
      header.style.background = "#1976d2";
      header.style.color = "white";
      header.style.textAlign = "center";
      header.style.fontWeight = "600";
      header.style.fontSize = "16px";
      header.style.padding = "6px 0";
      header.textContent = student.school?.school_name || "School Name";

      // Main section
      const body = document.createElement("div");
      body.style.display = "flex";
      body.style.alignItems = "center";
      body.style.justifyContent = "flex-start";
      body.style.padding = "12px";
      body.style.flex = "1";

      const photo = document.createElement("img");
      photo.src = student.student_image
        ? `/images/uploaded/student/${student.student_image}`
        : "https://via.placeholder.com/80x100?text=Photo";
      photo.style.width = "80px";
      photo.style.height = "100px";
      photo.style.borderRadius = "6px";
      photo.style.objectFit = "cover";
      photo.style.border = "1px solid #ccc";
      photo.style.marginRight = "14px";
      photo.style.flexShrink = "0";

      const info = document.createElement("div");
      info.style.display = "flex";
      info.style.flexDirection = "column";
      info.style.justifyContent = "center";
      info.style.gap = "4px";
      info.style.flex = "1";
      info.style.color = "#000";

      const nameEl = document.createElement("div");
      nameEl.style.fontSize = "13px";
      nameEl.style.color = "#000";
      nameEl.style.lineHeight = "1.4";
      nameEl.innerHTML = `<strong>Name:</strong> ${student.first_name || ""} ${
        student.last_name || ""
      }`;

      const idEl = document.createElement("div");
      idEl.style.fontSize = "13px";
      idEl.style.color = "#000";
      idEl.style.lineHeight = "1.4";
      idEl.innerHTML = `<strong>ID:</strong> ${
        student.student_id || student._id || "N/A"
      }`;

      const classEl = document.createElement("div");
      classEl.style.fontSize = "13px";
      classEl.style.color = "#000";
      classEl.style.lineHeight = "1.4";
      classEl.innerHTML = `<strong>Class:</strong> ${
        student.student_class?.class_standard?.standard || "-"
      } (${student.student_class?.class_section || ""})`;

      const dobEl = document.createElement("div");
      dobEl.style.fontSize = "13px";
      dobEl.style.color = "#000";
      dobEl.style.lineHeight = "1.4";
      dobEl.innerHTML = `<strong>DOB:</strong> ${
        student.dob ? new Date(student.dob).toLocaleDateString() : "—"
      }`;

      const validEl = document.createElement("div");
      validEl.style.fontSize = "13px";
      validEl.style.color = "#000";
      validEl.style.lineHeight = "1.4";
      validEl.innerHTML = `<strong>Phone No:</strong> ${
        student.phone || "N/A"
      }`;

      // Append info elements FIRST
      info.appendChild(nameEl);
      info.appendChild(idEl);
      info.appendChild(classEl);
      info.appendChild(dobEl);
      info.appendChild(validEl);

      // Then append to body
      body.appendChild(photo);
      body.appendChild(info);

      // Footer
      const footer = document.createElement("div");
      footer.style.background = "#1976d2";
      footer.style.color = "white";
      footer.style.textAlign = "center";
      footer.style.fontSize = "11px";
      footer.style.padding = "4px 0";
      footer.textContent = "STUDENT ID CARD";

      // Append all to card
      card.appendChild(header);
      card.appendChild(body);
      card.appendChild(footer);

      document.body.appendChild(card);

      // Wait for images to load
      await new Promise((resolve) => {
        if (photo.complete) {
          resolve();
        } else {
          photo.onload = resolve;
          photo.onerror = resolve;
        }
      });

      // console.log("Card HTML:", card.outerHTML); // Debug log

      // Capture card to image
      const canvas = await html2canvas(card, {
        scale: 2,
        logging: true,
        useCORS: true,
        allowTaint: true,
      });
      const imgData = canvas.toDataURL("image/png");

      const imgWidth = 350;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      // Center on page
      const x = (pageWidth - imgWidth) / 2;
      const y = (pageHeight - imgHeight) / 2;

      if (i > 0) pdf.addPage();
      pdf.addImage(imgData, "PNG", x, y, imgWidth, imgHeight);

      document.body.removeChild(card);
    }

    pdf.save("Borcelle_Student_ID_Cards.pdf");
    setMessage("PDF generated successfully!");
    setMessageType("success");
    setLoading(false);
    setSelectedStudents([]);
  };

  return (
    <>
      {message && (
        <MessageSnackbar
          message={message}
          type={messageType}
          handleClose={handleMessageClose}
        />
      )}
      <Box sx={{ height: "100%", paddingTop: "10px", paddingBottom: "60px" }}>
        {user?.role?.toLowerCase() === "clerk" && (
          <>
            <Paper>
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
                  margin: "auto",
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
                    formik.touched.first_name &&
                    Boolean(formik.errors.first_name)
                  }
                  helperText={
                    formik.touched.first_name && formik.errors.first_name
                  }
                />
                <TextField
                  label="Last Name"
                  name="last_name"
                  value={formik.values.last_name}
                  onChange={formik.handleChange}
                  error={
                    formik.touched.last_name && Boolean(formik.errors.last_name)
                  }
                  helperText={
                    formik.touched.last_name && formik.errors.last_name
                  }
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
                  error={
                    formik.touched.address && Boolean(formik.errors.address)
                  }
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
                    {classes
                      ?.filter(
                        (cls) =>
                          cls.class_standard?._id === formik.values.standard
                      )
                      .map((cls) => {
                        const studentCount = students.filter(
                          (s) => s.student_class?._id === cls._id
                        ).length;
                        const isFull = studentCount >= 2;
                        return (
                          <MenuItem
                            key={cls._id}
                            value={cls._id}
                            disabled={isFull}
                          >
                            {cls.class_standard?.standard} ({cls.class_section}){" "}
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
                <FormControl>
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
                <Box sx={{ width: "100%" }}>
                  <Button
                    sx={{ width: "100%", mb: 2 }}
                    type="submit"
                    variant="contained"
                  >
                    {loading ? "Loading..." : edit ? "Update" : "Register"}
                  </Button>
                  {edit && (
                    <Button
                      sx={{ width: "100%", mb: 2 }}
                      variant="outlined"
                      onClick={cancelEdit}
                    >
                      Cancel
                    </Button>
                  )}
                </Box>
              </Box>
            </Paper>
          </>
        )}

        <Typography
          variant="h2"
          sx={{ textAlign: "center", fontWeight: 400, mt: 4 }}
        >
          All Students Details
        </Typography>

        <Box sx={{ display: "flex", justifyContent: "center", mt: 3, gap: 2 }}>
          <TextField
            label="Search"
            value={params.search || ""}
            onChange={handleSearch}
          />
          <FormControl sx={{ width: 180 }}>
            <InputLabel>Student Class</InputLabel>
            <Select
              value={params.student_class || ""}
              onChange={handleClass}
              MenuProps={{
                PaperProps: {
                  style: {
                    maxHeight: 48 * 5.5, // 5 items + some padding
                    overflowY: "auto",
                  },
                },
              }}
            >
              <MenuItem value="">Select class</MenuItem>
              {classes.map((cls) => (
                <MenuItem key={cls._id} value={cls._id}>
                  {cls.class_standard?.standard} ({cls.class_section})
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>

        <Button
          variant="contained"
          color="primary"
          sx={{ mt: 2 }}
          onClick={handleDownloadPDF}
        >
          {loading ? "Loading..." : "Download ID Cards"} (
          {selectedStudents.length})
        </Button>

        {selectedStudents.length > 0 && (
          <Button
            variant="outlined"
            color="primary"
            sx={{ mt: 2, ml: 2 }}
            onClick={() => setSelectedStudents([])}
          >
            Clear Selection
          </Button>
        )}
        <TableContainer component={Paper} sx={{ mt: 4 }}>
          <Table sx={{ minWidth: 650 }} aria-label="subjects table">
            <TableHead>
              <TableRow>
                <TableCell padding="checkbox"></TableCell>
                <TableCell align="left">No</TableCell>
                <TableCell align="center">Student Id</TableCell>
                <TableCell align="center">Name</TableCell>
                <TableCell align="center">Email</TableCell>
                <TableCell align="center">Class</TableCell>
                {user?.role?.toLowerCase() === "clerk" && (
                  <TableCell align="center">Action</TableCell>
                )}
                <TableCell align="right">View</TableCell>
              </TableRow>
            </TableHead>
            {loading ? (
              <TableBody>
                <TableRow>
                  <TableCell colSpan={7} align="center">
                    <CircularProgress />
                  </TableCell>
                </TableRow>
              </TableBody>
            ) : (
              <TableBody>
                {students.map((x) => (
                  <TableRow
                    key={x._id}
                    sx={{ "&:last-child td, &:last-child th": { border: 0 } }}
                  >
                    <TableCell padding="checkbox">
                      <Checkbox
                        checked={selectedStudents.includes(x._id)}
                        onChange={(e) => handleCheckboxChange(e, x._id)}
                      />
                    </TableCell>
                    <TableCell align="left" component="th" scope="row">
                      {students.indexOf(x) + 1}
                    </TableCell>
                    <TableCell align="center" component="th" scope="row">
                      {x.student_id}
                    </TableCell>
                    <TableCell align="center" component="th" scope="row">
                      {x.first_name} {x.last_name}
                    </TableCell>
                    <TableCell align="center">{x.email}</TableCell>
                    <TableCell align="center">
                      {x.student_class?.class_standard?.standard} [{" "}
                      {x.student_class?.class_section} ]
                    </TableCell>

                    {user?.role?.toLowerCase() === "clerk" && (
                      <TableCell align="center">
                        <Box>
                          <Button onClick={() => handleEdit(x._id)}>
                            <EditIcon />
                          </Button>
                          <Button onClick={() => handleDelete(x._id)}>
                            <DeleteIcon sx={{ color: "red" }} />
                          </Button>
                        </Box>
                      </TableCell>
                    )}
                    <TableCell align="right">
                      <Button
                        component={Link}
                        to={`/school/students/${x._id}`}
                        variant="contained"
                        color="primary"
                        size="small"
                      >
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            )}
          </Table>
        </TableContainer>

        {/* Pagination */}
        <Box sx={{ display: "flex", justifyContent: "center", mt: 3 }}>
          <TablePagination
            component="div"
            count={meta.total}
            page={params.page - 1}
            onPageChange={handleChangePage}
            rowsPerPage={params.limit}
            onRowsPerPageChange={handleChangeRowsPerPage}
            rowsPerPageOptions={[2, 4, 8, 16, 32]}
          />
        </Box>
      </Box>
    </>
  );
}
