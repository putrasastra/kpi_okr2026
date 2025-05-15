export interface InputPlatformModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (values: PlatformFormValues) => void;
  initialValues?: PlatformFormValues;
  isEdit?: boolean;
}

export interface PlatformFormValues {
  name: string;
  icon_url?: string;
  color_code?: string;
}