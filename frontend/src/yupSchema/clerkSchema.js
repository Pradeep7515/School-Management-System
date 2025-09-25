import * as Yup from "yup";

export const clerkSchema = Yup.object().shape({
  name: Yup.string().required("Name is required"),
  email: Yup.string().email("Invalid email").required("Email is required"),
  password: Yup.string()
    .min(6, "Password must be at least 6 characters")
    .required("Password is required"),
  confirm_password: Yup.string()
    .oneOf([Yup.ref("password"), null], "Passwords must match")
    .required("Confirm password is required"),
  age: Yup.number().required("Age is required"),
  gender: Yup.string()
    .oneOf(["Male", "Female", "Other"], "Select valid gender")
    .required("Gender is required"),
  qualification: Yup.string().required("Qualification is required"),
  //   schoolId: Yup.string().required("School is required"),
  role: Yup.string().oneOf(["clerk", "principal"], "Invalid role"),
});
