import DatePicker from "@/components/utilities/date-picker/date-picker";
import { Button, Label, Modal, TextInput } from "flowbite-react";
import { Form, Formik } from "formik";
import Select from "react-select";

interface StatusOption {
  value: number;
  label: string;
}

interface RoleOption {
  value: string;
  label: string;
}

interface FilterFormValues {
  search: string;
  status: StatusOption[];
  lastMessageByRole: RoleOption[];
  startDate: string;
  endDate: string;
}

interface FilterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApply: (filters: {
    search: string;
    status: number[];
    lastMessageByRole: string[];
    startDate: string;
    endDate: string;
  }) => void;
  onReset: () => void;
  initialValues: FilterFormValues;
  statusOptions: StatusOption[];
  roleOptions: RoleOption[];
}

export default function FilterModal({
  isOpen,
  onClose,
  onApply,
  onReset,
  initialValues,
  statusOptions,
  roleOptions,
}: FilterModalProps) {
  return (
    <Modal show={isOpen} onClose={onClose} dismissible>
      <div className="border-b border-gray-200 px-6 py-4">
        <h3 className="text-lg font-medium">Filter Ticket</h3>
      </div>
      <div className="p-6">
        <Formik<FilterFormValues>
          initialValues={initialValues}
          onSubmit={(values) => {
            onApply({
              search: values.search,
              status: values.status.map((s) => s.value),
              lastMessageByRole: values.lastMessageByRole.map((r) => r.value),
              startDate: values.startDate,
              endDate: values.endDate,
            });
            onClose();
          }}
        >
          {({ values, setFieldValue }) => (
            <Form className="space-y-4">
              <div className="grid grid-cols-1 gap-4">
                <div>
                  <Label htmlFor="search">Search</Label>
                  <TextInput
                    id="search"
                    type="text"
                    placeholder="Search by ticket number, invoice no or delivery number..."
                    value={values.search}
                    onChange={(e) => setFieldValue("search", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="status">Status</Label>
                  <Select<StatusOption, true>
                    id="status"
                    isMulti
                    options={statusOptions}
                    value={values.status}
                    onChange={(selected) => setFieldValue("status", selected)}
                    className="mt-1"
                    classNamePrefix="select"
                    placeholder="Select status..."
                  />
                </div>
                <div>
                  <Label htmlFor="role">Last Message By</Label>
                  <Select<RoleOption, true>
                    id="role"
                    isMulti
                    options={roleOptions}
                    value={values.lastMessageByRole}
                    onChange={(selected) =>
                      setFieldValue("lastMessageByRole", selected)
                    }
                    className="mt-1"
                    classNamePrefix="select"
                    placeholder="Select role..."
                  />
                </div>
                <div>
                  <Label className="mb-1.5 block text-sm font-medium">
                    Date Range
                  </Label>
                  <div className="relative w-full">
                    <DatePicker
                      start_date="startDate"
                      end_date="endDate"
                      initialStartDate={
                        values.startDate
                          ? new Date(values.startDate)
                          : new Date()
                      }
                      initialEndDate={
                        values.endDate ? new Date(values.endDate) : new Date()
                      }
                      appenToBody={true}
                    />
                  </div>
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button color="gray" onClick={onReset}>
                  Reset Filters
                </Button>
                <Button type="submit">Apply Filters</Button>
              </div>
            </Form>
          )}
        </Formik>
      </div>
    </Modal>
  );
}
