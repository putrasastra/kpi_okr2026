import * as Yup from "yup";

export const CampaignSchema = Yup.object().shape({
  name: Yup.string()
    .min(3, "Nama campaign minimal 3 karakter")
    .max(50, "Nama campaign tidak boleh lebih dari 50 karakter")
    .required("Nama campaign tidak boleh kosong"),
});