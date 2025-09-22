import * as yup from "yup";

export const examinationSchema = yup.object({
  subject: yup.string().required("Subject is required"),
  examtype: yup.string().required("Exam type is required"),
  //   class: yup.string().required("Class is required"),
  date: yup
    .date()
    .required("Date is required")
    .min(new Date(), "Due date cannot be in the past"),
});
