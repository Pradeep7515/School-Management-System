import React, { useState } from "react";
import { useFormik } from "formik";
import axios from "axios";
import { TextField, Button, Box, Typography, Paper } from "@mui/material";
import { baseApi } from "../../../environment.js";
import MessageSnackbar from "../../../basc utility components/snackbar/MessageSnackbar.jsx";
import { parentSchema } from "../../../yupSchema/parentSchema.js";

export default function ParentRegisterForm() {
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");

  const handleMessageClose = () => {
    setMessage("");
  };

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
    <Box
      component={"div"}
      sx={{
        backgroundImage:
          "url(https://plus.unsplash.com/premium_photo-1661456342021-faa4a2ac84f1)",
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
        }}
      >
        <Typography variant="h4" sx={{ textAlign: "center", mb: 2 }}>
          Parent Registration
        </Typography>

        <Box
          component="form"
          onSubmit={formik.handleSubmit}
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 1,
          }}
        >
          <TextField
            label="Email"
            name="email"
            value={formik.values.email}
            onChange={formik.handleChange}
            error={formik.touched.email && Boolean(formik.errors.email)}
            helperText={formik.touched.email && formik.errors.email}
          />
          <TextField
            label="Phone"
            name="phone"
            value={formik.values.phone}
            onChange={formik.handleChange}
            error={formik.touched.phone && Boolean(formik.errors.phone)}
            helperText={formik.touched.phone && formik.errors.phone}
          />
          <TextField
            label="Password"
            type="password"
            name="password"
            value={formik.values.password}
            onChange={formik.handleChange}
            error={formik.touched.password && Boolean(formik.errors.password)}
            helperText={formik.touched.password && formik.errors.password}
          />
          <TextField
            label="Confirm Password"
            type="password"
            name="confirm_password"
            value={formik.values.confirm_password}
            onChange={formik.handleChange}
            error={
              formik.touched.confirm_password &&
              Boolean(formik.errors.confirm_password)
            }
            helperText={
              formik.touched.confirm_password && formik.errors.confirm_password
            }
          />
          <Button type="submit" variant="contained">
            Register
          </Button>
        </Box>
      </Paper>
    </Box>
  );
}
