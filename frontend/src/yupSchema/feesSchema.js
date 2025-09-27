import * as yup from "yup";

export const getFeesSchema = (remainingBalance) =>
  yup.object({
    student_id: yup.string().required("Student Id is required"),
    amount: yup
      .number()
      .typeError("Amount must be a number")
      .required("Amount is required")
      .max(
        remainingBalance,
        `Amount cannot exceed remaining balance: ${remainingBalance}`
      ),
  });
