import * as yup from "yup";

export const teacherSchema = yup.object({
  name: yup
    .string()
    .min(3, "Teacher name must be at least 3 characters long")
    .required("Teacher name is required"),
  email: yup.string().email("Invalid email").required("Email is required"),
  age: yup.string().required("Age is required"),
  gender: yup.string().required("Gender is required"),
  qualification: yup.string().required("Qualification is required"),
  password: yup
    .string()
    .min(8, "Password must be at least 8 characters long")
    .required("Password is required"),
  confirm_password: yup
    .string()
    .min(8, "Password must be at least 8 characters long")
    .oneOf([yup.ref("password"), null], "Passwords must match"),
  subjects: yup.array().of(yup.string()).default([]),
});

export const teacherEditSchema = yup.object({
  name: yup
    .string()
    .min(3, "Teacher name must be at least 3 characters long")
    .required("Teacher name is required"),
  email: yup.string().email("Invalid email").required("Email is required"),
  age: yup.string().required("Age is required"),
  gender: yup.string().required("Gender is required"),
  qualification: yup.string().required("Qualification is required"),
  password: yup.string().min(8, "Password must be at least 8 characters long"),
  confirm_password: yup
    .string()
    .min(8, "Password must be at least 8 characters long")
    .oneOf([yup.ref("password"), null], "Passwords must match"),
  subjects: yup.array().of(yup.string()).default([]),
});
