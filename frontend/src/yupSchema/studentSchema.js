import * as yup from "yup";

// Schema for creating a new student
export const guardianSchema = yup.object({
  name: yup.string().required("Guardian name is required"),
  email: yup
    .string()
    .email("Invalid email")
    .required("Guardian email is required"),
  relation: yup.string().required("Relation is required"),
});

export const studentSchema = yup.object({
  first_name: yup
    .string()
    .min(3, "Student first name must be at least 3 characters")
    .required("Student first name is required"),
  last_name: yup
    .string()
    .min(3, "Student last name must be at least 3 characters")
    .required("Student last name is required"),
  address: yup.string().required("Address is required"),
  phone: yup.string().required("Phone number is required"),
  dob: yup.string().required("Date of birth is required"),
  email: yup.string().email("Invalid email").required("Email is required"),
  standard: yup.string().required("Standard is required"),
  student_class: yup.string().required("Student class is required"),
  age: yup
    .number()
    .typeError("Age must be a number")
    .positive()
    .integer()
    .required("Age is required"),
  gender: yup.string().required("Gender is required"),
  guardians: yup
    .array()
    .of(guardianSchema)
    .min(1, "At least one guardian is required"),
  password: yup
    .string()
    .min(8, "Password must be at least 8 characters")
    .required("Password is required"),
  confirm_password: yup
    .string()
    .oneOf([yup.ref("password"), null], "Passwords must match")
    .required("Confirm password is required"),
});

export const studentEditSchema = yup.object({
  first_name: yup
    .string()
    .min(3, "Student first name must be at least 3 characters")
    .required("Student first name is required"),
  last_name: yup
    .string()
    .min(3, "Student last name must be at least 3 characters")
    .required("Student last name is required"),
  address: yup.string().required("Address is required"),
  phone: yup.string().required("Phone number is required"),
  dob: yup.string().required("Date of birth is required"),
  email: yup.string().email("Invalid email").required("Email is required"),
  standard: yup.string().required("Standard is required"),
  student_class: yup.string().required("Student class is required"),
  age: yup
    .number()
    .typeError("Age must be a number")
    .positive()
    .integer()
    .required("Age is required"),
  gender: yup.string().required("Gender is required"),
  guardians: yup
    .array()
    .of(guardianSchema)
    .min(1, "At least one guardian is required"),
  password: yup
    .string()
    .min(8, "Password must be at least 8 characters")
    .notRequired(),
  confirm_password: yup
    .string()
    .oneOf([yup.ref("password"), null], "Passwords must match")
    .notRequired(),
});
