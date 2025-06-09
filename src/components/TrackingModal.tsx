import { API_URLS } from "@/lib/api-urls";
import axios from "axios";
import { Modal } from "flowbite-react";
import moment from "moment";
import { useEffect, useState } from "react";

export interface TrackingDetail {
  desc: string;
  status: string | null;
  note: string | null;
  driver_name: string | null;
  driver_phone: string | null;
  photo: string | null;
  time: string;
}

export interface TrackingData {
  delivery_number: string;
  sla_min: number;
  sla_max: number;
  driver_name: string | null;
  driver_phone: string | null;
  created_at: string;
  wait_to_pickup_at: string | null;
  dispatch_at: string | null;
  process_return_at: string | null;
  return_at: string | null;
  delivered_at: string | null;
  problem_description: string | null;
  retur_description: string | null;
  delivered_description: string | null;
  photo_pod: string | null;
  details: TrackingDetail[];
}

interface TrackingModalProps {
  isOpen: boolean;
  onClose: () => void;
  deliveryNumber: string;
}

const TrackingTimeline = ({ details }: { details: TrackingDetail[] }) => {
  return (
    <div className="relative">
      <div className="absolute top-0 left-4 h-full w-0.5 bg-gray-200"></div>
      <div className="max-h-[60vh] space-y-6 overflow-y-auto pr-2">
        {details
          .slice()
          .reverse()
          .map((detail, index) => (
            <div key={index} className="relative flex gap-4">
              <div className="z-10 flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-blue-600">
                <div className="h-2 w-2 rounded-full bg-blue-600"></div>
              </div>
              <div className="flex-1 space-y-1">
                <p className="font-medium text-gray-900">{detail.desc}</p>
                <p className="text-sm text-gray-500">
                  {moment(detail.time).format("DD-MM-YYYY HH:mm")}
                </p>
                {detail.note && (
                  <p className="text-sm text-gray-600">{detail.note}</p>
                )}
                {detail.driver_name && (
                  <div className="mt-2 rounded-lg bg-gray-50 p-2">
                    <p className="text-sm font-medium text-gray-700">
                      Driver: {detail.driver_name}
                    </p>
                    {detail.driver_phone && (
                      <p className="text-sm text-gray-500">
                        Phone: {detail.driver_phone}
                      </p>
                    )}
                  </div>
                )}
                {detail.photo && (
                  <div className="mt-2">
                    <img
                      src={detail.photo}
                      alt="Tracking photo"
                      className="max-h-40 rounded-lg object-cover"
                    />
                  </div>
                )}
              </div>
            </div>
          ))}
      </div>
    </div>
  );
};

export const TrackingModal = ({
  isOpen,
  onClose,
  deliveryNumber,
}: TrackingModalProps) => {
  const [trackingData, setTrackingData] = useState<TrackingData | null>(null);
  const [isLoadingTracking, setIsLoadingTracking] = useState(false);

  const fetchTrackingData = async () => {
    if (!deliveryNumber) return;

    setIsLoadingTracking(true);
    try {
      const response = await axios.get(
        API_URLS.BASE_URL + `/v1/tracking?delivery_number=${deliveryNumber}`,
        {
          headers: {
            accept: "application/json, text/plain, */*",
            authorization:
              "Basic TmpRMVlqVXhNalZtT0dJM1pHWmlPRFkxWW1GbU1tUm1ZakZtTm1ObU9EWTpPREEzTm1JM1pqUmpPV1l3TURobFl6YzNNRE5oTTJFd09USXhZbUZtTWpV",
          },
        },
      );
      setTrackingData(response.data.data);
    } catch (error) {
      console.error("Error fetching tracking data:", error);
    } finally {
      setIsLoadingTracking(false);
    }
  };

  // Fetch tracking data when modal opens
  useEffect(() => {
    if (isOpen && deliveryNumber) {
      fetchTrackingData();
    }
  }, [isOpen, deliveryNumber]);

  return (
    <Modal show={isOpen} onClose={onClose} size="xl" dismissible>
      <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
        <div className="flex items-center gap-2">
          <span className="text-lg font-semibold text-gray-900">
            Tracking Information
          </span>
          {trackingData && (
            <span className="text-sm font-normal text-gray-500">
              ({trackingData.delivery_number})
            </span>
          )}
        </div>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-500">
          <svg
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
      </div>
      <div className="max-h-[100vh] overflow-y-auto p-6">
        {isLoadingTracking ? (
          <div className="flex items-center justify-center py-8">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent"></div>
          </div>
        ) : trackingData ? (
          <div className="space-y-6">
            {/* SLA Information */}
            <div className="rounded-lg bg-gray-50 p-4 dark:bg-gray-700">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    SLA
                  </p>
                  <p className="font-medium dark:text-gray-300">
                    {trackingData.sla_min} - {trackingData.sla_max} days
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Created At
                  </p>
                  <p className="font-medium dark:text-gray-300">
                    {moment(trackingData.created_at).format("DD-MM-YYYY HH:mm")}
                  </p>
                </div>
                {trackingData.wait_to_pickup_at &&
                  trackingData.sla_min &&
                  trackingData.sla_max && (
                    <div className="col-span-2">
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        Estimated Delivered
                      </p>
                      <p className="font-medium dark:text-gray-300">
                        {moment(trackingData.wait_to_pickup_at)
                          .add(trackingData.sla_min, "days")
                          .format("DD-MM-YYYY")}{" "}
                        sampai{" "}
                        {moment(trackingData.wait_to_pickup_at)
                          .add(trackingData.sla_max, "days")
                          .format("DD-MM-YYYY")}
                      </p>
                    </div>
                  )}
              </div>
            </div>

            {/* Timeline Component */}
            <TrackingTimeline details={trackingData.details} />
          </div>
        ) : (
          <div className="py-8 text-center text-gray-500">
            No tracking information available
          </div>
        )}
      </div>
    </Modal>
  );
};
