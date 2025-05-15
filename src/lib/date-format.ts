import { format, parseISO } from "date-fns";
import { id } from "date-fns/locale";

export const dateFormatMonthText = (
  date: string | null | undefined,
): string => {
  if (!date) return "-";

  try {
    const parsedDate = parseISO(date);
    return format(parsedDate, "dd MMMM yyyy", { locale: id });
  } catch (error) {
    console.error("Error formatting date:", error);
    return date || "-";
  }
};

export const dateFormatWithSlash = (
  date: string | null | undefined,
): string => {
  if (!date) return "-";

  try {
    const parsedDate = parseISO(date);
    return format(parsedDate, "dd/MM/yyyy", { locale: id });
  } catch (error) {
    console.error("Error formatting date:", error);
    return date || "-";
  }
};

export const dateFormatWithTime = (
  date: string | null | undefined,
): string => {
  if (!date) return "-";

  try {
    const parsedDate = parseISO(date);
    return format(parsedDate, "dd/MM/yyyy hh:MM:ss", { locale: id });
  } catch (error) {
    console.error("Error formatting date:", error);
    return date || "-";
  }
};

export const formatDatePeriode = (startDate: string, endDate: string): string => {
  try {
    const start = new Date(startDate).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
    });
    const end = new Date(endDate).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
    return `${start} - ${end}`;
  } catch (error) {
    return "Invalid date";
  }
};
