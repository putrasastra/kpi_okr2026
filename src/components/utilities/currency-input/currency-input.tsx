"use client";

import React, { useEffect, useState } from "react";
import { useField } from "formik";
import { TextInput } from "flowbite-react";
import { CurrencyInputProps } from "./types";

const CurrencyInput: React.FC<CurrencyInputProps> = ({
  id,
  name,
  placeholder = "Rp 0",
  disabled = false,
}) => {
  const [field, meta, helpers] = useField(name);
  const { setValue } = helpers;

  const [displayValue, setDisplayValue] = useState(() => {
    return field.value ? formatCurrency(field.value) : "";
  });

  function formatCurrency(value: number | string): string {
    if (!value) return "";

    const numericValue = value.toString().replace(/[^\d]/g, "");

    if (!numericValue) return "";

    const formatted = new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(Number(numericValue));

    return formatted.replace("IDR", "Rp").replace("Rp ", "Rp");
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value;
    const numericValue = inputValue.replace(/[^\d]/g, "");

    if (!numericValue) {
      setDisplayValue("");
      setValue(0);
    } else {
      const numericAsInt = parseInt(numericValue, 10);
      setDisplayValue(formatCurrency(numericAsInt));
      setValue(numericAsInt);
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    field.onBlur(e);
    if (!displayValue) {
      setValue(0);
    }
  };

  const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    e.target.select();
  };

  useEffect(() => {
    if (field.value !== undefined && field.value !== null) {
      setDisplayValue(formatCurrency(field.value));
    }
  }, [field.value]);

  return (
    <div>
      <TextInput
        id={id}
        type="text"
        name={field.name}
        placeholder={placeholder}
        disabled={disabled}
        value={displayValue}
        onChange={handleChange}
        onBlur={handleBlur}
        onFocus={handleFocus}
        className={`${meta.touched && meta.error ? "border-red-500" : ""}`}
      />
    </div>
  );
};

export default CurrencyInput;
