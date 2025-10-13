import * as yup from "yup";

export const classSchema = yup.object({
  class_standard: yup
    .string()
    .min(1, "Atleast 1 characters are required")
    .required("Class standard is required"),

  class_section: yup.string().required("Class section is required"),
});
