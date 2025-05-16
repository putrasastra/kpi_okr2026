export interface Option {
  value: string | number;
  label: string;
}

export interface ReactSelectProps {
  id: string;
  name: string;
  label?: string;
  placeholder?: string;
  options: Option[];
  isRequired?: boolean;
  isSearchable?: boolean;
  isClearable?: boolean;
  isMulti?: boolean;
  isDisabled?: boolean;
  usePortal?: boolean;
  value?: string;
  className?: string;
}