import { FocusEvent, ChangeEvent } from 'react';

export interface ImageDropzoneProps {
  field: {
    name: string;
    value: string;
    onChange: (e: ChangeEvent<HTMLInputElement>) => void;
    onBlur: (e: FocusEvent<HTMLInputElement>) => void;
  };
  form: {
    setFieldValue: (field: string, value: string | File) => void;
    setFieldError: (field: string, message: string) => void;
  };
  error?: string;
  touched?: boolean;
  maxSizeMB?: number;
  acceptedFileTypes?: string;
  dropzoneText?: string;
  dropzoneSubText?: string;
}