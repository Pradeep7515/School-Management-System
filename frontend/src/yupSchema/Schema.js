const schema = Yup.object().shape({
  student_id: Yup.string().required("Student is required"),
  amount: Yup.number()
    .required("Amount is required")
    .positive("Amount must be positive")
    .test("max-fees", "Paid amount cannot exceed total fees", function (value) {
      const { student_id } = this.parent;
      if (!student_id || !totalFees[student_id]) return true; // use component state
      const paidSoFar = studentFees
        .filter((f) => f.student_id?._id === student_id)
        .reduce((sum, f) => sum + f.amount, 0);
      return value <= totalFees[student_id] - paidSoFar;
    }),
});
