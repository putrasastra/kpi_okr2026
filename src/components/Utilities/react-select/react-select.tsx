"use client";

import { useField, useFormikContext } from "formik";
import React, { useMemo } from "react";
import { ReactSelectProps, Option } from "./types";
import dynamic from "next/dynamic";
import { useTheme } from "next-themes";

const Select = dynamic(() => import("react-select"), {
  ssr: false,
});

export const ReactSelect = ({
  id,
  name,
  label,
  placeholder = "Select...",
  options,
  isRequired = false,
  isSearchable = true,
  isClearable = true,
  isMulti = false,
  isDisabled = false,
  usePortal = false,
  className = "",
}: ReactSelectProps) => {
  const { theme } = useTheme();
  const { setFieldValue, setFieldTouched } = useFormikContext();
  const [field, meta] = useField(name);

  const selectedValue = useMemo(() => {
    const currentValue = field.value;

    if (currentValue === undefined || currentValue === null || currentValue === 0) {
      return null;
    }

    if (isMulti) {
      const values = Array.isArray(currentValue) ? currentValue : [currentValue];
      return options.filter(option => values.includes(option.value));
    } 
    else {
      return options.find(option => option.value === currentValue) || null;
    }
  }, [field.value, options, isMulti]);

  const handleChange = (selectedOption: any) => {
    if (isMulti) {
      setFieldValue(
        name,
        selectedOption
          ? selectedOption.map((option: Option) => option.value)
          : [],
      );
    } else {
      setFieldValue(name, selectedOption?.value || 0);
    }
  };

  const handleBlur = () => {
    setFieldTouched(name, true);
  };

  return (
    <div className={`space-y-2 ${className}`}>
      {label && (
        <label
          htmlFor={id}
          className="block text-sm font-medium text-gray-900 dark:text-gray-200"
        >
          {label} {isRequired && <span className="text-red-500">*</span>}
        </label>
      )}
      <Select
        id={id}
        name={name}
        placeholder={placeholder}
        classNamePrefix="react-select"
        className="w-full"
        options={options}
        onChange={handleChange}
        onBlur={handleBlur}
        isSearchable={isSearchable}
        isClearable={isClearable}
        isMulti={isMulti}
        isDisabled={isDisabled}
        menuPortalTarget={usePortal ? document.body : null}
        menuPosition={usePortal ? "absolute" : "absolute"}
        value={selectedValue} // Use the converted value
        styles={{
          control: (base) => ({
            ...base,
            height: "43px",
            borderRadius: "0.5rem",
            backgroundColor: theme === "dark" ? "#374151" : "#F9FAFB",
            borderColor:
              meta.touched && meta.error
                ? "#ef4444"
                : theme === "dark"
                  ? "#4b5563"
                  : "#d1d5db",
            color: theme === "dark" ? "#f3f4f6" : "#1f2937",
            "&:hover": {
              borderColor: theme === "dark" ? "#6b7280" : "#9ca3af",
            },
          }),
          menu: (base) => ({
            ...base,
            zIndex: usePortal ? 9999 : 50,
            backgroundColor: theme === "dark" ? "#1f2937" : "white",
            borderColor: theme === "dark" ? "#4b5563" : "#e5e7eb",
          }),
          menuPortal: (base) => ({
            ...base,
            zIndex: 9999,
          }),
          option: (base, state) => ({
            ...base,
            backgroundColor: state.isSelected
              ? "#4267b2"
              : state.isFocused
                ? theme === "dark"
                  ? "#374151"
                  : "#f3f4f6"
                : theme === "dark"
                  ? "#1f2937"
                  : "white",
            color: state.isSelected
              ? "white"
              : theme === "dark"
                ? "#f3f4f6"
                : "#1f2937",
            "&:hover": {
              backgroundColor: state.isSelected
                ? "#4267b2"
                : theme === "dark"
                  ? "#374151"
                  : "#f3f4f6",
            },
          }),
          singleValue: (base) => ({
            ...base,
            color: theme === "dark" ? "#f3f4f6" : "#1f2937",
          }),
          input: (base) => ({
            ...base,
            color: theme === "dark" ? "#f3f4f6" : "#1f2937",
          }),
          placeholder: (base) => ({
            ...base,
            color: theme === "dark" ? "#9ca3af" : "#6b7280",
          }),
        }}
      />
      
      {meta.touched && meta.error && (
        <div className="mt-1 text-xs text-red-500">{meta.error}</div>
      )}
    </div>
  );
};

export default ReactSelect;
