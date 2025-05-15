import * as Yup from "yup";

export const PlatformSchema = Yup.object().shape({
  name: Yup.string()
    .min(3, "Nama platform minimal 3 karakter")
    .max(50, "Nama platform tidak boleh lebih dari 50 karakter")
    .required("Nama platform tidak boleh kosong"),
});
