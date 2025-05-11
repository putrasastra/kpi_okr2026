import * as Yup from "yup";

export const BudgetRequestSchema = Yup.object().shape({
  title: Yup.string().required("Judul harus diisi"),
  campaign_id: Yup.number()
    .typeError("Pilih tujuan campaign")
    .min(1, "Pilih tujuan campaign")
    .required("Tujuan campaign harus diisi"),
  platform_id: Yup.number()
    .typeError("Pilih platform")
    .min(1, "Pilih platform")
    .required("Platform harus dipilih"),
  amount: Yup.number()
    .required("Jumlah budget harus diisi")
    .min(10000, "Budget minimal Rp 10.000")
    .typeError("Budget harus berupa angka"),
  target_audience: Yup.string().required("Target audience harus diisi"),
  campaign_start_date: Yup.string().required("Tanggal mulai harus diisi"),
  campaign_end_date: Yup.string().required("Tanggal selesai harus diisi"),
  urgent_flag: Yup.boolean(),
});