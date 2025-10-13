import * as yup from "yup";

export const standardSchema = yup.object({
  standard: yup
    .number()
    .min(1, "Atleast 1 characters are required")
    .required("Standard is required"),

  total_fees: yup.number().required("Total fees is required"),
});
