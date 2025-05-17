"use client";

import {
  addDays,
  endOfYear,
  format,
  isSameDay,
  startOfYear,
  subYears,
} from "date-fns";
import { id } from "date-fns/locale";
import { useFormikContext } from "formik";
import { useEffect, useRef, useState } from "react";
import { DateRangePicker } from "react-date-range";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";
import { FaCalendarAlt } from "react-icons/fa";
import {
  DatePickerProps,
  DatePickerValues,
  DateRangeItem,
  RangeData,
} from "./types";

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
  const { setFieldValue } = useFormikContext<DatePickerValues>();
  const [range, setRange] = useState<DateRangeItem[]>([
    {
      startDate: initialStartDate || new Date(),
      endDate: initialEndDate || addDays(new Date(), 7),
      key: "selection",
    },
  ]);
  const [clickCount, setClickCount] = useState(0);
  const staticRanges = [
    {
      label: "Hari Ini",
      range: () => ({
        startDate: new Date(),
        endDate: new Date(),
      }),
      isSelected(range: RangeData) {
        const definedRange = this.range();
        return (
          isSameDay(range.startDate, definedRange.startDate) &&
          isSameDay(range.endDate, definedRange.endDate)
        );
      },
    },
    {
      label: "Kemarin",
      range: () => {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        return {
          startDate: yesterday,
          endDate: yesterday,
        };
      },
      isSelected(range: RangeData) {
        const definedRange = this.range();
        return (
          isSameDay(range.startDate, definedRange.startDate) &&
          isSameDay(range.endDate, definedRange.endDate)
        );
      },
    },
    {
      label: "Minggu Ini",
      range: () => {
        const today = new Date();
        const startOfWeek = new Date(today);
        startOfWeek.setDate(today.getDate() - today.getDay());
        return {
          startDate: startOfWeek,
          endDate: today,
        };
      },
      isSelected(range: RangeData) {
        const definedRange = this.range();
        return (
          isSameDay(range.startDate, definedRange.startDate) &&
          isSameDay(range.endDate, definedRange.endDate)
        );
      },
    },
    {
      label: "Minggu Lalu",
      range: () => {
        const today = new Date();
        const startOfLastWeek = new Date(today);
        startOfLastWeek.setDate(today.getDate() - today.getDay() - 7);
        const endOfLastWeek = new Date(startOfLastWeek);
        endOfLastWeek.setDate(startOfLastWeek.getDate() + 6);
        return {
          startDate: startOfLastWeek,
          endDate: endOfLastWeek,
        };
      },
      isSelected(range: RangeData) {
        const definedRange = this.range();
        return (
          isSameDay(range.startDate, definedRange.startDate) &&
          isSameDay(range.endDate, definedRange.endDate)
        );
      },
    },
    {
      label: "Bulan Ini",
      range: () => {
        const today = new Date();
        const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
        return {
          startDate: startOfMonth,
          endDate: today,
        };
      },
      isSelected(range: RangeData) {
        const definedRange = this.range();
        return (
          isSameDay(range.startDate, definedRange.startDate) &&
          isSameDay(range.endDate, definedRange.endDate)
        );
      },
    },
    {
      label: "Bulan Lalu",
      range: () => {
        const today = new Date();
        const startOfLastMonth = new Date(
          today.getFullYear(),
          today.getMonth() - 1,
          1,
        );
        const endOfLastMonth = new Date(
          today.getFullYear(),
          today.getMonth(),
          0,
        );
        return {
          startDate: startOfLastMonth,
          endDate: endOfLastMonth,
        };
      },
      isSelected(range: RangeData) {
        const definedRange = this.range();
        return (
          isSameDay(range.startDate, definedRange.startDate) &&
          isSameDay(range.endDate, definedRange.endDate)
        );
      },
    },
    {
      label: "Tahun Ini",
      range: () => ({
        startDate: startOfYear(new Date()),
        endDate: endOfYear(new Date()),
      }),
      isSelected(range: RangeData) {
        const definedRange = this.range();
        return (
          isSameDay(range.startDate, definedRange.startDate) &&
          isSameDay(range.endDate, definedRange.endDate)
        );
      },
    },
    {
      label: "Tahun Lalu",
      range: () => {
        const lastYear = subYears(new Date(), 1);
        return {
          startDate: startOfYear(lastYear),
          endDate: endOfYear(lastYear),
        };
      },
      isSelected(range: RangeData) {
        const definedRange = this.range();
        return (
          isSameDay(range.startDate, definedRange.startDate) &&
          isSameDay(range.endDate, definedRange.endDate)
        );
      },
    },
  ];

  const initialRenderRef = useRef(true);

  useEffect(() => {
    if (initialRenderRef.current) {
      initialRenderRef.current = false;
      return;
    }

    if (range[0] && range[0].startDate && range[0].endDate) {
      setFieldValue(
        start_date,
        formatISODateInLocalTimezone(range[0].startDate),
      );
      setFieldValue(end_date, formatISODateInLocalTimezone(range[0].endDate));
    }
  }, [range, setFieldValue, start_date, end_date]);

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

  useEffect(() => {
    if (initialStartDate && initialEndDate) {
      const currentStartDate = range[0]?.startDate;
      const currentEndDate = range[0]?.endDate;

      const newStartDate = new Date(initialStartDate);
      const newEndDate = new Date(initialEndDate);

      if (
        !currentStartDate ||
        !currentEndDate ||
        !isSameDay(currentStartDate, newStartDate) ||
        !isSameDay(currentEndDate, newEndDate)
      ) {
        setRange([
          {
            startDate: newStartDate,
            endDate: newEndDate,
            key: "selection",
          },
        ]);
      }
    }
  }, [initialStartDate, initialEndDate]);

  const handleRangeChange = (item: { selection: RangeData }) => {
    if (item.selection && item.selection.startDate && item.selection.endDate) {
      setRange([
        {
          startDate: item.selection.startDate,
          endDate: item.selection.endDate,
          key: "selection",
        },
      ]);

      const newClickCount = clickCount + 1;
      setClickCount(newClickCount);

      if (
        newClickCount >= 2 ||
        staticRanges.some((range) =>
          range.isSelected({
            startDate: item.selection.startDate,
            endDate: item.selection.endDate,
          }),
        )
      ) {
        setTimeout(() => {
          setIsOpen(false);
          setClickCount(0);
        }, 100);
      }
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
        className="flex h-11 cursor-pointer items-center justify-between rounded-lg border border-gray-300 bg-white px-4 hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-700 dark:hover:bg-gray-700"
        onClick={() => {
          if (!isOpen) {
            setClickCount(0);
          }
          setIsOpen(!isOpen);
        }}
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
            locale={id}
            staticRanges={staticRanges}
            editableDateInputs={true}
            moveRangeOnFirstSelection={false}
            showSelectionPreview={true}
            showMonthAndYearPickers={true}
            months={2}
            direction="horizontal"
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
