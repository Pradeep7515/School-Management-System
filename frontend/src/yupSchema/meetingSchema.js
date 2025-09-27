import * as yup from "yup";

export const meetingSchema = yup.object({
  title: yup.string().required("Title is required"),
  meeting_type: yup
    .string()
    .oneOf(["Parent-Teacher", "Parent", "Teacher"])
    .required("Meeting type is required"),
  date: yup.date().required("Date is required"),
  // start_time: yup.date().required("Start time is required"),
  // end_time: yup
  //   .date()
  //   .min(yup.ref("start_time"), "End time cannot be before start time")
  //   .required("End time is required"),
  start_time: yup
    .string()
    .matches(
      /^([01]\d|2[0-3]):([0-5]\d)$/,
      "Start time must be in HH:MM format"
    )
    .required("Start time is required"),
  end_time: yup
    .string()
    .matches(/^([01]\d|2[0-3]):([0-5]\d)$/, "End time must be in HH:MM format")
    .required("End time is required")
    .test(
      "is-after-start",
      "End time cannot be before start time",
      function (value) {
        const { start_time } = this.parent;
        if (!start_time || !value) return true; // skip if missing
        return value > start_time; // simple string comparison works for "HH:MM"
      }
    ),
  location: yup.string().required("Location is required"),
  agenda: yup.string().required("Agenda is required"),
  notes: yup.string(),
  status: yup
    .string()
    .oneOf(["Scheduled", "Completed", "Cancelled"])
    .notRequired(),
});
