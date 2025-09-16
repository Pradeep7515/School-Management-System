import * as yup from "yup";

export const studentSchema = yup.object({
  name: yup
    .string()
    .min(3, "Owner name must be at least 3 characters long")
    .required("Owner name is required"),
  email: yup.string().email("Invalid email").required("Email is required"),
  student_class: yup.string().required("Student class is required"),
  age: yup.string().required("Age is required"),
  gender: yup.string().required("Gender is required"),
  guardian_name: yup
    .string()
    .min(3, "Guardian name must be at least 3 characters long")
    .required("Guardian name is required"),
  guardian_phone: yup
    .string()
    .matches(/^[0-9]+$/, "Guardian phone must contain only digits")
    .min(9, "Guardian phone must be at least 9 digits long")
    .max(11, "Guardian phone must be at most 11 digits long")
    .required("Guardian phone is required"),

  password: yup
    .string()
    .min(8, "Password must be at least 8 characters long")
    .required("Password is required"),
  confirm_password: yup
    .string()
    .min(8, "Password must be at least 8 characters long")
    .required("Password is required")
    .oneOf([yup.ref("password"), null], "Passwords must match"),
});

export const studentEditSchema = yup.object({
  name: yup
    .string()
    .min(3, "Owner name must be at least 3 characters long")
    .required("Owner name is required"),
  email: yup.string().email("Invalid email").required("Email is required"),
  student_class: yup.string().required("Student class is required"),
  age: yup.string().required("Age is required"),
  gender: yup.string().required("Gender is required"),
  guardian_name: yup
    .string()
    .min(3, "Guardian name must be at least 3 characters long")
    .required("Guardian name is required"),
  guardian_phone: yup
    .string()
    .matches(/^[0-9]+$/, "Guardian phone must contain only digits")
    .min(9, "Guardian phone must be at least 9 digits long")
    .max(11, "Guardian phone must be at most 11 digits long")
    .required("Guardian phone is required"),

  password: yup.string().min(8, "Password must be at least 8 characters long"),
  // .required("Password is required"),
  confirm_password: yup
    .string()
    .min(8, "Password must be at least 8 characters long")
    // .required("Password is required")
    .oneOf([yup.ref("password"), null], "Passwords must match"),
});
