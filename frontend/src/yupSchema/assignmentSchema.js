import * as yup from "yup";

export const assignmentSchema = yup.object({
  title: yup
    .string()
    .required("Title is required")
    .min(3, "Title must be at least 3 characters")
    .max(100, "Title can't exceed 100 characters"),

  description: yup
    .string()
    .required("Description is required")
    .min(5, "Description must be at least 5 characters")
    .max(1000, "Description can't exceed 1000 characters"),

  subject: yup.string().required("Subject is required"),

  date: yup
    .date()
    .required("Due date is required")
    .min(new Date(), "Due date cannot be in the past"),
});
