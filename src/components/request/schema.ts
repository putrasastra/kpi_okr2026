import * as Yup from "yup";

export const ApprovalSchema = Yup.object().shape({
  status: Yup.string()
    .oneOf(["APPROVED", "REJECT"], "Status tidak valid")
    .required("Status harus dipilih"),
  rejection_reason: Yup.string().when("status", {
    is: "REJECT",
    then: (schema) => schema.min(3, "Alasan penolakan minimal 3 karakter"),
    otherwise: (schema) => schema.notRequired(),
  }),
});
