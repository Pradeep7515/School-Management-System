import * as yup from "yup";

export const multiExamSchema = yup.object().shape({
  // SINGLE ENTRY FIELDS
  standard: yup.string().required("Standard is required"),
  class: yup.string().required("Class is required"),
  examType: yup.string().required("Exam type is required"),

  // MULTIPLE EXAM FIELDS
  exams: yup
    .array()
    .of(
      yup.object({
        exam_date: yup
          .date()
          .typeError("Invalid date")
          .required("Exam date is required"),
        subject: yup.string().required("Subject is required"),
        total_mark: yup
          .number()
          .typeError("Total mark must be a number")
          .required("Total mark is required")
          .positive("Total mark must be positive")
          .max(1000, "Total mark cannot exceed 1000"),
        pass_mark: yup
          .number()
          .typeError("Pass mark must be a number")
          .required("Pass mark is required")
          .positive("Pass mark must be positive")
          .max(yup.ref("total_mark"), "Pass mark cannot exceed total mark"),
      })
    )
    .min(1, "At least one exam entry is required"),
});
