"use client";

import { useEffect, useRef, useState } from "react";
import { DateRangePicker } from "react-date-range";
import { useFormikContext } from "formik";
import { addDays, format } from "date-fns";
import { id } from "date-fns/locale";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";
import { FaCalendarAlt } from "react-icons/fa";

interface BudgetFormValues {
  start_date: string;
  end_date: string;
  [key: string]: any;
}

interface DateRangeItem {
  startDate: Date;
  endDate: Date;
  key: string;
}

interface DatePickerProps {
  start_date: string;
  end_date: string;
  appenToBody?: boolean;
  initialStartDate: Date;
  initialEndDate: Date;
}

const formatISODateInLocalTimezone = (date: Date) => {
  const offset = date.getTimezoneOffset();
  const localDate = new Date(date.getTime() - offset * 60000);
  return localDate.toISOString().split("T")[0];
};

const DatePicker = ({
  start_date,
  end_date,
  initialStartDate,
  initialEndDate,
  appenToBody = false,
}: DatePickerProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const calendarRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLDivElement>(null);
  const { values, setFieldValue } = useFormikContext<BudgetFormValues>();
  const [range, setRange] = useState<DateRangeItem[]>([
    {
      startDate: initialStartDate || new Date(),
      endDate: initialEndDate || addDays(new Date(), 7),
      key: "selection",
    },
  ]);

  useEffect(() => {
    if (range[0] && range[0].startDate && range[0].endDate) {
      setFieldValue(
        start_date,
        formatISODateInLocalTimezone(range[0].startDate),
      );
      setFieldValue(end_date, formatISODateInLocalTimezone(range[0].endDate));
    }
  }, [range, setFieldValue]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        calendarRef.current &&
        !calendarRef.current.contains(event.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleRangeChange = (item: any) => {
    if (item.selection && item.selection.startDate && item.selection.endDate) {
      setRange([
        {
          startDate: item.selection.startDate,
          endDate: item.selection.endDate,
          key: "selection",
        },
      ]);
    }
  };

  const formatDisplayDate = (date: Date) => {
    return format(date, "dd MMMM yyyy", { locale: id });
  };

  const displayValue =
    range[0] && range[0].startDate && range[0].endDate
      ? `${formatDisplayDate(range[0].startDate)} - ${formatDisplayDate(range[0].endDate)}`
      : "Pilih periode kampanye";

  return (
    <div className={appenToBody ? "" : "relative"}>
      <div
        ref={inputRef}
        className="flex cursor-pointer items-center justify-between rounded-lg border border-gray-300 bg-white px-4 py-2 hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-700 dark:hover:bg-gray-700"
        onClick={() => setIsOpen(!isOpen)}
      >
        <span
          className={`${!displayValue.includes("Pilih") ? "text-gray-900 dark:text-gray-100" : "text-gray-500 dark:text-gray-100"}`}
        >
          {displayValue}
        </span>
        <FaCalendarAlt className="text-gray-500" />
      </div>

      {isOpen && (
        <div
          ref={calendarRef}
          className="absolute right-0 z-50 mt-1 rounded-lg border border-gray-200 bg-white shadow-lg"
        >
          <DateRangePicker
            onChange={handleRangeChange}
            ranges={range}
            editableDateInputs={true}
            moveRangeOnFirstSelection={false}
            showSelectionPreview={true}
            months={2}
            locale={id}
            direction="horizontal"
            showMonthAndYearPickers={true}
            dateDisplayFormat="dd MMMM yyyy"
            rangeColors={["#3b82f6", "#10b981", "#6366f1"]}
          />
        </div>
      )}

      <input type="hidden" name={start_date} />
      <input type="hidden" name={end_date} />
    </div>
  );
};

export default DatePicker;
