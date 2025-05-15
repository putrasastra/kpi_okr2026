export interface ApprovalFormValues {
  status: string;
  rejection_reason: string;
}

export interface ApprovalModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: { 
    status: "APPROVED" | "REJECT"; 
    rejectionReason?: string;
  }) => void;
  isLoading: boolean;
  itemId: number | null;
  initialValues?: ApprovalFormValues;
}