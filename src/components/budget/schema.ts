import * as Yup from "yup";

export const BudgetSchema = Yup.object().shape({
  name: Yup.string()
    .min(3, "Nama budget minimal 3 karakter")
    .max(50, "Nama budget tidak boleh lebih dari 50 karakter")
    .required("Nama budget tidak boleh kosong"),
  description: Yup.string()
    .min(3, "Deskripsi minimal 3 karakter")
    .max(50, "Deskripsi tidak boleh lebih dari 50 karakter")
    .required("Deskripsi tidak boleh kosong"),
  total_amount: Yup.number().required("Nominal tidak boleh kosong"),
  is_active: Yup.boolean().required("Pilihan tidak boleh kosong"),
});
