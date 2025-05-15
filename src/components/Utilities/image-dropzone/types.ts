export interface ImageDropzoneProps {
  field: {
    name: string;
    value: string;
    onChange: (e: any) => void;
    onBlur: (e: any) => void;
  };
  form: {
    setFieldValue: (field: string, value: any) => void;
    setFieldError: (field: string, message: string) => void;
  };
  error?: string;
  touched?: boolean;
  maxSizeMB?: number;
  acceptedFileTypes?: string;
  dropzoneText?: string;
  dropzoneSubText?: string;
}