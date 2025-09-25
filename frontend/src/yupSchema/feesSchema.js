import * as yup from "yup";

export const feesSchema = yup.object({
  student_id: yup.string().required("Student Id is required"),

  amount: yup.string().required("Amount is required"),
});
