import DatePicker from "@/components/utilities/date-picker/date-picker";
import { exportTicketing } from "@/services/ticket/ticket-service";
import { Button, Label, Modal, TextInput } from "flowbite-react";
import { Form, Formik } from "formik";
import moment from "moment";
import { useSession } from "next-auth/react";
import Select from "react-select";
import * as XLSX from "xlsx";

interface StatusOption {
  value: number;
  label: string;
}

interface RoleOption {
  value: string;
  label: string;
}

interface ExpeditionOption {
  value: number;
  label: string;
}

interface FilterFormValues {
  search: string;
  status: StatusOption[];
  lastMessageByRole: RoleOption[];
  startDate: string;
  endDate: string;
  expedition?: ExpeditionOption[];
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
    expeditions?: number[];
  }) => void;
  onReset: () => void;
  initialValues: FilterFormValues;
  statusOptions: StatusOption[];
  roleOptions: RoleOption[];
  expeditionOptions?: ExpeditionOption[];
}

export default function FilterModal({
  isOpen,
  onClose,
  onApply,
  onReset,
  initialValues,
  statusOptions,
  roleOptions,
  expeditionOptions = [],
}: FilterModalProps) {
  const { data: session } = useSession();
  const handleExport = async (values: FilterFormValues) => {
    try {
      const response = await exportTicketing({
        order: "desc",
        sortBy: "id",
        search: values.search,
        status: values.status.map((s) => s.value),
        last_message_by_role: values.lastMessageByRole.map((r) => r.value),
        start_date: values.startDate,
        end_date: values.endDate,
      });

      // Format the data
      const formattedData = response.data.map((item: any) => {
        // Split paths and create hyperlinks, handle empty paths
        const paths =
          item.paths && item.paths.trim() !== ""
            ? item.paths
                .split(",")
                .map((path: string) => path.trim())
                .filter((path: string) => path !== "")
            : [];

        return {
          ...item,
          created_at: moment(item.created_at).format("DD-MM-YYYY HH:mm"),
          updated_at: moment(item.updated_at).format("DD-MM-YYYY HH:mm"),
          paths: paths.length > 0 ? paths.join("\n") : "-",
          _paths: paths, // Store paths separately for hyperlinks
        };
      });

      // Create workbook and worksheet
      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.json_to_sheet(formattedData);

      // Add hyperlinks to the worksheet

      formattedData.forEach((row: any, rowIndex: number) => {
        row._paths.forEach((link: string, linkIndex: number) => {
          const cellRef = XLSX.utils.encode_cell({
            r: rowIndex + 1,
            c: 14 + linkIndex,
          }); // Kolom M, N, dst.
          ws[cellRef] = {
            t: "s",
            v: link,
            l: {
              Target: link,
              Tooltip: "Klik untuk buka",
            },
          };
        });
      });

      // Remove the temporary _paths property
      formattedData.forEach((row: any) => delete row._paths);

      // Set column widths
      const colWidths = [
        { wch: 5 }, // ID
        { wch: 20 }, // Ticket Number
        { wch: 20 }, // Delivery Number
        { wch: 20 }, // Expedition
        { wch: 20 }, // Division
        { wch: 10 }, // Status
        { wch: 20 }, // Seller Name
        { wch: 20 }, // Created By
        { wch: 20 }, // Category
        { wch: 20 }, // Invalid Category
        { wch: 50 }, // First Message
        { wch: 50 }, // Paths
        { wch: 20 }, // Created At
        { wch: 20 }, // Updated At
      ];
      ws["!cols"] = colWidths;

      // Add worksheet to workbook
      XLSX.utils.book_append_sheet(wb, ws, "Tickets");

      // Generate filename with current timestamp
      const timestamp = moment().format("DD-MM-YYYY-HH-mm-ss");
      const filename = `ticketing-${timestamp}.xlsx`;

      // Generate Excel file and trigger download
      XLSX.writeFile(wb, filename);
    } catch (error) {
      console.error("Error exporting tickets:", error);
    }
  };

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
              expeditions: values.expedition?.map((e) => e.value) || [],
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
                {session?.user?.role != "ROLE_EKSPEDISI" && (
                  <div>
                    <Label htmlFor="expedition">Expedition</Label>
                    <Select<ExpeditionOption, true>
                      id="expedition"
                      isMulti
                      isClearable
                      options={expeditionOptions}
                      value={values.expedition || []}
                      onChange={(selected) =>
                        setFieldValue("expedition", selected)
                      }
                      className="mt-1"
                      classNamePrefix="select"
                      placeholder="Select expedition(s)..."
                    />
                  </div>
                )}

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
                <Button color={"green"} onClick={() => handleExport(values)}>
                  Export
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
