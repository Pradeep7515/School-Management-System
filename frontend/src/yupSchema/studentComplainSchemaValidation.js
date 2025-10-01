import * as yup from "yup";

export const studentComplainSchema = yup.object({
  title: yup
    .string()
    .min(2, "At least 2 characters are required")
    .required("Title is required"),
  description: yup
    .string()
    .min(8, "At least 8 characters are required")
    .required("Description is required"),
  category: yup.string().required("Category is required"),
  incidentDate: yup.date().nullable(),
  location: yup.string(),
});
