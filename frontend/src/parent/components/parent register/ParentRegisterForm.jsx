import React, { useState } from "react";
import { useFormik } from "formik";
import * as yup from "yup";
import axios from "axios";
import { TextField, Button, Box, Typography } from "@mui/material";
import { baseApi } from "../../../environment.js";
import MessageSnackbar from "../../../basc utility components/snackbar/MessageSnackbar.jsx";
import { parentSchema } from "../../../yupSchema/parentSchema.js";

export default function ParentRegisterForm() {
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");

  const formik = useFormik({
    initialValues: {
      email: "",
      phone: "",
      password: "",
      confirm_password: "",
    },
    validationSchema: parentSchema,
    onSubmit: async (values) => {
      try {
        const resp = await axios.post(`${baseApi}/parent/register`, values);
        setMessage(resp.data.message);
        setMessageType("success");
      } catch (error) {
        setMessage(error.response?.data?.message || error.message);
        setMessageType("error");
      }
    },
  });

  return (
    <Box sx={{ width: "40vw", margin: "auto", mt: 5 }}>
      {message && (
        <MessageSnackbar
          message={message}
          type={messageType}
          handleClose={() => setMessage("")}
        />
      )}
      <Typography variant="h4" sx={{ textAlign: "center", mb: 3 }}>
        Parent Registration
      </Typography>
      <form onSubmit={formik.handleSubmit}>
        <TextField
          label="Email"
          name="email"
          fullWidth
          value={formik.values.email}
          onChange={formik.handleChange}
          error={formik.touched.email && Boolean(formik.errors.email)}
          helperText={formik.touched.email && formik.errors.email}
          sx={{ mb: 2 }}
        />
        <TextField
          label="Phone"
          name="phone"
          fullWidth
          value={formik.values.phone}
          onChange={formik.handleChange}
          error={formik.touched.phone && Boolean(formik.errors.phone)}
          helperText={formik.touched.phone && formik.errors.phone}
          sx={{ mb: 2 }}
        />
        <TextField
          label="Password"
          name="password"
          type="password"
          fullWidth
          value={formik.values.password}
          onChange={formik.handleChange}
          error={formik.touched.password && Boolean(formik.errors.password)}
          helperText={formik.touched.password && formik.errors.password}
          sx={{ mb: 2 }}
        />
        <TextField
          label="Confirm Password"
          name="confirm_password"
          type="password"
          fullWidth
          value={formik.values.confirm_password}
          onChange={formik.handleChange}
          error={
            formik.touched.confirm_password &&
            Boolean(formik.errors.confirm_password)
          }
          helperText={
            formik.touched.confirm_password && formik.errors.confirm_password
          }
          sx={{ mb: 2 }}
        />
        <Button type="submit" variant="contained" fullWidth>
          Register / Update
        </Button>
      </form>
    </Box>
  );
}
