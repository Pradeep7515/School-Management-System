import * as yup from "yup";

export const eventSchema = yup.object({
  title: yup.string().required("Title is required"),
  type: yup
    .string()
    .oneOf(["Sports", "Cultural", "Meeting", "Other"])
    .required("Event type is required"),
  date: yup.date().required("Date is required"),
  time: yup
    .string()
    .matches(/^([01]\d|2[0-3]):([0-5]\d)$/, "Time must be in HH:MM format")
    .required("Time is required"),
  location: yup.string().required("Location is required"),
  description: yup.string().required("Description is required"),
  status: yup
    .string()
    .oneOf(["Scheduled", "Completed", "Cancelled"])
    .notRequired(),
});
