export interface InputCampaignModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (values: CampaignFormValues) => void;
  initialValues?: CampaignFormValues;
  isEdit?: boolean;
}

export interface CampaignFormValues {
  name: string;
}