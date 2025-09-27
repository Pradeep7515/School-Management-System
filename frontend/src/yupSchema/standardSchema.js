import * as yup from "yup";

export const standardSchema = yup.object({
  standard: yup
    .string()
    .min(2, "Atleast 2 characters are required")
    .required("Standard is required"),

  total_fees: yup.string().required("Total fees is required"),
});
