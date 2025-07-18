"use client";

import axiosInstance from "@/components/providers/axios-instance";
import { TrackingModal } from "@/components/TrackingModal";
import LexicalEditor from "@/components/utilities/lexical-editor/lexical-editor";
import { getAllTicketInvalidCategories } from "@/services/ticket-invalid-category/ticket-category-service";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Alert, Button, Label, Modal, Spinner } from "flowbite-react";
import moment from "moment";
import { useSession } from "next-auth/react";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useDropzone } from "react-dropzone";
import { HiPaperAirplane, HiUpload } from "react-icons/hi";
import { HiChatBubbleLeftRight } from "react-icons/hi2";

export default function TicketDetailPage() {
  const { id } = useParams();
  const { data: session } = useSession();
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [file, setFile] = useState<any | null>(null);
  const [showFullAddress, setShowFullAddress] = useState(false);
  const [showImageModal, setShowImageModal] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [replyTo, setReplyTo] = useState<null | {
    id: number;
    message: string;
    created_by_name: string;
  }>(null);
  const [sending, setSending] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [droppedFile, setDroppedFile] = useState<File | null>(null);
  const [statusLoading, setStatusLoading] = useState(false);
  const [statusSuccess, setStatusSuccess] = useState("");
  const [statusError, setStatusError] = useState("");
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [pendingStatus, setPendingStatus] = useState<number | null>(null);
  const [showFullMessage, setShowFullMessage] = useState(false);
  const [highlightedMessageId, setHighlightedMessageId] = useState<
    number | null
  >(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isTrackingModalOpen, setIsTrackingModalOpen] = useState(false);
  const [deliveryNumber, setDeliveryNumber] = useState("");
  const [isInvalidModalOpen, setIsInvalidModalOpen] = useState(false);
  const [selectedInvalidCategory, setSelectedInvalidCategory] = useState<
    number | null
  >(null);
  const [isSubmittingInvalid, setIsSubmittingInvalid] = useState(false);

  const queryClient = useQueryClient();
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const messageRefs = useRef<Map<number, HTMLDivElement | null>>(new Map());
  // Add a ref to the form so we can trigger submit programmatically
  const formRef = useRef<HTMLFormElement | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["ticket-detail", id, session?.user?.id],
    queryFn: async () => {
      const res = await axiosInstance.get(
        `/secure/v1/ticketing/detail/${id}?user_id=${session?.user?.id}`,
      );
      return res.data.data;
    },
    enabled: !!id && !!session?.user?.id,
  });

  const { data: invalidCategories } = useQuery({
    queryKey: ["ticket-invalid-categories"],
    queryFn: getAllTicketInvalidCategories,
  });

  useEffect(() => {
    if (data?.messages && data.messages.length > 0) {
      chatEndRef.current?.scrollIntoView({ behavior: "instant" });
    }
  }, [data?.messages]);

  useEffect(() => {
    if (statusSuccess) {
      const timer = setTimeout(() => setStatusSuccess(""), 3000);
      return () => clearTimeout(timer);
    }
  }, [statusSuccess]);

  useEffect(() => {
    if (statusError) {
      const timer = setTimeout(() => setStatusError(""), 3000);
      return () => clearTimeout(timer);
    }
  }, [statusError]);

  useEffect(() => {
    if (highlightedMessageId) {
      const timer = setTimeout(() => {
        setHighlightedMessageId(null);
      }, 2000); // Remove highlight after 2 seconds
      return () => clearTimeout(timer);
    }
  }, [highlightedMessageId]);

  if (isLoading || !data) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Spinner size="xl" />
      </div>
    );
  }

  const summary = [
    { label: "Ticket", value: data.ticket_no },
    {
      label: "Status",
      value:
        data.status == 0
          ? "Pending"
          : data.status == 1
            ? "On Progress"
            : data.status == 2
              ? "Reopen"
              : "Closed",
    },
    { label: "Kategori", value: data.category_name },
    { label: "Delivery number", value: data.delivery_number },
    { label: "Warehouse", value: data.warehouse_code },
    { label: "Last status", value: data.status_pengiriman_desc },
    { label: "Remark", value: data.remark || "-" },
    {
      label: "Nomor customer",
      value: `(+${data.customer_country_code}) ${data.customer_phone}` || "-",
    },
    {
      label: "Customer",
      value: (
        <a
          href={`https://wa.me/${data.customer_country_code}${data.customer_phone}`}
          target="_blank"
          className="text-blue-500 underline"
        >
          {data.customer_name || "-"}
        </a>
      ),
    },
    {
      label: "CS",
      value: (
        <a
          href={`https://wa.me/${data.salesman_phone_country_code}${data.salesman_phone}`}
          target="_blank"
          className="text-blue-500 underline"
        >
          {data.salesman_name || "-"}
        </a>
      ),
    },
    {
      label: "Address",
      value: data.customer_address,
    },
  ];

  function DropzoneArea() {
    const { getRootProps, getInputProps, isDragActive } = useDropzone({
      accept: { "image/*": [] },
      multiple: false,
      onDrop: (acceptedFiles) => {
        if (acceptedFiles && acceptedFiles.length > 0) {
          setDroppedFile(acceptedFiles[0]);
        }
      },
    });

    return (
      <div
        {...getRootProps()}
        className={`flex h-32 w-full cursor-pointer items-center justify-center rounded border-2 border-dashed transition-colors ${
          isDragActive
            ? "border-blue-500 bg-blue-50"
            : "border-gray-300 bg-gray-100"
        }`}
      >
        <input {...getInputProps()} />
        {isDragActive ? (
          <p>Drop the file here ...</p>
        ) : (
          <p>Drag & drop a file here, or click to select</p>
        )}
      </div>
    );
  }

  async function handleStatusUpdate(newStatus: number) {
    setStatusLoading(true);
    setStatusSuccess("");
    setStatusError("");
    try {
      await axiosInstance.put(
        `/secure/v1/ticketing/update-status?user_id=${session?.user?.id}`,
        {
          ticketing_id: data.id,
          status: newStatus,
        },
      );
      setStatusSuccess("Status updated successfully");
      queryClient.invalidateQueries({
        queryKey: ["ticket-detail", id, session?.user?.id],
      });
    } catch (err) {
      setStatusError("Failed to update status");
    } finally {
      setStatusLoading(false);
    }
  }

  const handleInvalidSubmit = async () => {
    if (!selectedInvalidCategory) return;

    setIsSubmittingInvalid(true);
    try {
      await axiosInstance.put(`/secure/v1/ticketing/update-invalid`, {
        ticket_id: parseInt(id as string),
        invalid_category_id: selectedInvalidCategory,
      });
      setIsInvalidModalOpen(false);
      setSelectedInvalidCategory(null);
      queryClient.invalidateQueries({
        queryKey: ["ticket-detail", id, session?.user?.id],
      });
      setStatusSuccess("Ticket marked as invalid successfully");
    } catch (err) {
      setStatusError("Failed to mark ticket as invalid. Please try again.");
    } finally {
      setIsSubmittingInvalid(false);
    }
  };

  // Refactor the form submit logic into a function
  const handleFormSubmit = async (e?: React.FormEvent) => {
    console.log(message);

    if (e) e.preventDefault();
    if (message.trim() == "") return;
    if (!message.trim()) return;
    setSending(true);
    setMessage("");

    // Prepare payload
    const payload = {
      ticketing_id: Number(id),
      message,
      is_reply: !!replyTo,
      parent_id: replyTo?.id ?? null,
      attachment: file ? [file.filename] : [],
    };

    try {
      await axiosInstance.post(
        `/secure/v1/ticketing/message?user_id=${session?.user?.id}`,
        payload,
      );
      setFile(null);
      setReplyTo(null);
      // Optionally refetch messages
      queryClient.invalidateQueries({
        queryKey: ["ticket-detail", id, session?.user?.id],
      });
      chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    } catch (err) {
      // Handle error (show alert, etc.)
      console.error(err);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex flex-col gap-x-5 bg-gray-100 lg:flex-row lg:items-start dark:bg-gray-900">
      {/* Sidebar Summary */}
      <div className="order-1 rounded-lg bg-white p-4 lg:order-2 lg:max-w-xs dark:bg-gray-800">
        <h2 className="text-lg font-bold">Summary</h2>
        <div className="my-2 border-b-1 border-gray-200"></div>
        <ul className="space-y-1">
          {summary.map((item) =>
            item.label === "Address" ? (
              <li
                key={item.label}
                className="my-2 flex flex-col items-start rounded-lg bg-gray-500 p-2 text-white"
              >
                <span className="mb-1 font-medium">{item.label}</span>
                <span className="w-full break-words">
                  {data.customer_address &&
                  data.customer_address.length > 100 ? (
                    <>
                      {showFullAddress
                        ? data.customer_address
                        : data.customer_address.slice(0, 100) + "..."}
                      <button
                        type="button"
                        className="ml-2 text-blue-300 underline"
                        onClick={() => setShowFullAddress((prev) => !prev)}
                      >
                        {showFullAddress ? "less" : "more"}
                      </button>
                    </>
                  ) : (
                    data.customer_address || "-"
                  )}
                </span>
              </li>
            ) : (
              <li key={item.label} className="flex justify-between">
                <span className="font-medium">{item.label}</span>
                <span>{item.value}</span>
              </li>
            ),
          )}
        </ul>
        {statusSuccess && (
          <Alert
            color="success"
            className="my-2"
            onDismiss={() => setStatusSuccess("")}
          >
            {statusSuccess}
          </Alert>
        )}
        {statusError && (
          <Alert
            color="failure"
            className="my-2"
            onDismiss={() => setStatusError("")}
          >
            {statusError}
          </Alert>
        )}
        <div className="mb-2 flex gap-2">
          {(data.status == 1 || data.status == 2 || data.status == 9) && (
            <>
              <Button
                className="flex-1 bg-red-500 text-white hover:bg-red-600"
                onClick={() => {
                  setPendingStatus(3);
                  setShowConfirmModal(true);
                }}
                disabled={statusLoading}
              >
                {statusLoading ? <Spinner size="sm" /> : "Close ticket"}
              </Button>
            </>
          )}
          {data.status == 3 && (
            <Button
              className="flex-1 bg-green-600 text-white hover:bg-green-700"
              onClick={() => {
                setPendingStatus(2);
                setShowConfirmModal(true);
              }}
              disabled={statusLoading}
            >
              {statusLoading ? <Spinner size="sm" /> : "Reopen ticket"}
            </Button>
          )}

          <Button
            className="flex-1 bg-blue-500 text-white hover:bg-blue-600"
            onClick={() => {
              if (data.delivery_number) {
                setDeliveryNumber(data.delivery_number);
                setIsTrackingModalOpen(true);
              }
            }}
          >
            Tracking
          </Button>
        </div>

        {data.status != 10 && session?.user.role != "ROLE_EKSPEDISI" && (
          <Button
            className="mb-2 w-full bg-emerald-500 text-white hover:bg-emerald-600"
            onClick={() => {
              setPendingStatus(10);
              setShowConfirmModal(true);
            }}
            disabled={statusLoading}
          >
            {statusLoading ? <Spinner size="sm" /> : "Pending expedition"}
          </Button>
        )}

        {
          <Button
            className="mb-2 w-full bg-yellow-500 text-white hover:bg-yellow-600"
            onClick={() => setIsInvalidModalOpen(true)}
          >
            Invalid ticket
          </Button>
        }
        <Button className="w-full" color="gray" onClick={() => router.back()}>
          Kembali
        </Button>
      </div>

      {/* Main Chat Area */}
      <div className="order-2 mt-5 flex flex-1 flex-col md:mt-0 md:min-h-[calc(100vh-10rem)] lg:order-1">
        <div
          className="bg-primary-500 rounded-t-lg px-4 py-4 text-lg font-bold text-white"
          dangerouslySetInnerHTML={{ __html: data.subject }}
        ></div>
        <div className="max-h-[calc(50vh)] flex-1 space-y-4 overflow-y-auto bg-white p-4 dark:bg-gray-800">
          {data.messages.length === 0 ? (
            <div className="flex min-h-[calc(50vh-2rem)] flex-col items-center justify-center">
              <div className="bg-primary-100 dark:bg-primary-900 mb-4 rounded-full p-3">
                <HiChatBubbleLeftRight className="text-primary-500 dark:text-primary-300 h-6 w-6" />
              </div>
              <p className="text-center text-gray-500 dark:text-gray-400">
                Belum terdapat chat
              </p>
            </div>
          ) : (
            data.messages.map((msg: any) => {
              const isCurrentUser = msg.created_by_id === session?.user?.id;
              if (msg.is_log) {
                // Log message: full width, centered
                return (
                  <div key={msg.id} className="mb-2 flex w-full justify-center">
                    <div className="w-full">
                      <div
                        className={`rounded px-3 py-2 text-center text-sm text-white ${
                          msg.message.includes("Closed")
                            ? "bg-red-500"
                            : msg.message.includes("Reopen")
                              ? "bg-green-500"
                              : "bg-blue-500"
                        }`}
                      >
                        <strong>Log:</strong>{" "}
                        <div
                          dangerouslySetInnerHTML={{ __html: msg.message }}
                        ></div>
                        <span className="text-xs text-gray-200">
                          {" "}
                          [{msg.created_by_name ?? "Auto System"} -{" "}
                          {moment(msg.created_at).format("DD-MM-YYYY HH:mm")}]
                        </span>
                      </div>
                    </div>
                  </div>
                );
              }

              // Find the replied-to message if this is a reply
              let repliedMsg = null;
              if (msg.is_reply && msg.reply_id) {
                repliedMsg = data.messages.find(
                  (m: any) => m.id === msg.reply_id,
                );
              }

              return (
                <div
                  key={msg.id}
                  ref={(el) => {
                    messageRefs.current.set(msg.id, el);
                  }}
                  className={`mb-2 flex flex-col ${isCurrentUser ? "items-end" : "items-start"} ${
                    highlightedMessageId === msg.id ? "animate-highlight" : ""
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="font-bold">{msg.created_by_name}</span>
                  </div>
                  <div
                    className={`max-w-xs ${isCurrentUser ? "text-right" : "text-left"}`}
                  >
                    {/* Stitched reply preview */}
                    {repliedMsg && (
                      <div
                        className="mb-1 cursor-pointer rounded border-l-4 border-blue-400 bg-blue-50 px-2 py-1 text-xs text-blue-800 hover:bg-blue-100 dark:bg-blue-900 dark:text-blue-200 dark:hover:bg-blue-800"
                        onClick={() => {
                          const messageElement = messageRefs.current.get(
                            repliedMsg.id,
                          );
                          if (messageElement) {
                            messageElement.scrollIntoView({
                              behavior: "smooth",
                              block: "center",
                            });
                            setHighlightedMessageId(repliedMsg.id);
                          }
                        }}
                        title="Click to scroll to original message"
                      >
                        <span className="font-semibold">
                          {repliedMsg.created_by_name}:{" "}
                        </span>
                        <div
                          className="italic"
                          dangerouslySetInnerHTML={{
                            __html: repliedMsg.message,
                          }}
                        ></div>
                      </div>
                    )}
                    <div
                      className={`mb-1 rounded px-3 py-2 ${
                        isCurrentUser
                          ? "bg-blue-500 text-white"
                          : msg.type_sender == 1
                            ? "bg-pink-400 text-white dark:bg-pink-700"
                            : "bg-gray-200 dark:bg-gray-700"
                      }`}
                      onDoubleClick={() => {
                        setReplyTo({
                          id: msg.id,
                          message: msg.message,
                          created_by_name: msg.created_by_name,
                        });
                        // Scroll to the message being replied to
                        const messageElement = messageRefs.current.get(msg.id);
                        if (messageElement) {
                          messageElement.scrollIntoView({
                            behavior: "smooth",
                            block: "center",
                          });
                        }
                      }}
                      title="Double click to reply"
                      style={{ cursor: "pointer" }}
                    >
                      <div dangerouslySetInnerHTML={{ __html: msg.message }} />
                      <span
                        className={`text-xs ${
                          isCurrentUser
                            ? "bg-blue-500 text-white"
                            : msg.type_sender == 1
                              ? "bg-pink-400 text-white dark:bg-pink-700"
                              : "bg-gray-200 dark:bg-gray-700"
                        }`}
                      >
                        {moment(msg.created_at).format("DD-MM-YYYY HH:mm")}
                      </span>
                    </div>

                    {msg.attachments && msg.attachments.length > 0 && (
                      <div className="mb-1 flex gap-2">
                        {msg.attachments.map((url: string, idx: number) => (
                          <img
                            key={idx}
                            src={url}
                            alt="attachment"
                            className="h-32 w-32 cursor-pointer rounded border object-cover"
                            onClick={() => {
                              setSelectedImage(url);
                              setShowImageModal(true);
                            }}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
          <div ref={chatEndRef} />
        </div>

        {file && (
          <div className="mb-2 flex items-start gap-2 rounded bg-blue-100 px-3 py-2 text-sm text-blue-800">
            <span className="shrink-0 font-semibold">
              <img
                key={file.filename}
                src={file.url}
                alt="attachment"
                className="h-12 w-12 cursor-pointer rounded border object-cover"
                onClick={() => {
                  setSelectedImage(file.url);
                  setShowImageModal(true);
                }}
              />
            </span>
          </div>
        )}

        {replyTo && (
          <div className="mb-2 flex items-start gap-2 rounded bg-blue-100 px-3 py-2 text-sm text-blue-800">
            <span className="shrink-0 font-semibold">
              {replyTo.created_by_name}:
            </span>
            <div className="min-w-0 flex-1">
              <span className="break-words">
                {replyTo.message.length > 100 ? (
                  <>
                    {showFullMessage ? (
                      <div
                        dangerouslySetInnerHTML={{ __html: replyTo.message }}
                      ></div>
                    ) : (
                      <div
                        dangerouslySetInnerHTML={{
                          __html: replyTo.message.slice(0, 100) + "...",
                        }}
                      ></div>
                    )}
                    <button
                      type="button"
                      className="ml-2 shrink-0 text-xs text-blue-600 underline"
                      onClick={() => setShowFullMessage((prev) => !prev)}
                    >
                      {showFullMessage ? "less" : "more"}
                    </button>
                  </>
                ) : (
                  <div
                    dangerouslySetInnerHTML={{ __html: replyTo.message }}
                  ></div>
                )}
              </span>
            </div>
            <button
              className="ml-2 shrink-0 text-xs text-red-500 underline"
              onClick={() => {
                setReplyTo(null);
                setShowFullMessage(false);
              }}
              type="button"
            >
              Cancel
            </button>
          </div>
        )}
        {/* Message Input */}
        <form
          ref={formRef}
          className="flex items-end gap-2 border-t bg-white p-2 dark:bg-gray-800"
          onSubmit={handleFormSubmit}
        >
          <Button
            color="light"
            type="button"
            disabled={data.status == 3}
            className="p-2"
            onClick={() => setShowUploadModal(true)}
          >
            <HiUpload className="h-5 w-5" />
          </Button>
          <div className="flex flex-grow flex-col">
            <LexicalEditor
              placeholder="Tulis pesan..."
              value={message}
              disabled={data.status == 3}
              onChange={setMessage}
              onEnter={() => {
                if (!sending && !isLoading && data.status !== 3) {
                  handleFormSubmit();
                }
              }}
            />
          </div>
          <Button
            color="dark"
            type="submit"
            className="self-end px-6"
            disabled={sending || isLoading || data.status == 3}
          >
            {sending || isLoading ? (
              <span className="flex items-center">
                <Spinner size="sm" className="mr-2" />
                Mengirim...
              </span>
            ) : (
              <>
                Kirim
                <HiPaperAirplane className="ml-2 h-5 w-5" />
              </>
            )}
          </Button>
        </form>
      </div>

      <Modal
        show={showImageModal}
        onClose={() => setShowImageModal(false)}
        size="4xl"
        dismissible
      >
        <div className="flex w-full justify-end p-4">
          <span className="text-lg font-semibold">Preview</span>
        </div>
        <div className="relative flex h-full w-full items-center justify-center bg-black">
          {selectedImage && (
            <img
              src={selectedImage}
              alt="Full"
              className="h-auto max-h-[80vh] w-full rounded object-contain"
            />
          )}
          <button
            onClick={() => setShowImageModal(false)}
            className="absolute top-4 right-4 z-10 rounded-full bg-red-500 p-2 px-5 text-white"
          >
            <span className="text-xl font-bold">&times;</span>
          </button>
          <button
            onClick={async () => {
              if (selectedImage) {
                try {
                  const response = await fetch(selectedImage);
                  const blob = await response.blob();
                  const url = window.URL.createObjectURL(blob);
                  const link = document.createElement("a");
                  link.href = url;
                  link.download = selectedImage.split("/").pop() || "image";
                  document.body.appendChild(link);
                  link.click();
                  document.body.removeChild(link);
                  window.URL.revokeObjectURL(url);
                } catch (error) {
                  console.error("Error downloading image:", error);
                }
              }
            }}
            className="absolute top-4 right-20 z-10 rounded-full bg-blue-500 p-2 px-5 text-white hover:bg-blue-600"
          >
            Download
          </button>
        </div>
      </Modal>

      <Modal
        show={showUploadModal}
        onClose={() => {
          setShowUploadModal(false);
          setDroppedFile(null);
          setUploadProgress(0);
        }}
        size="md"
        dismissible
      >
        <div className="relative flex flex-col items-center p-6">
          <h3 className="mb-4 text-lg font-medium">Upload Attachment</h3>
          <DropzoneArea />
          {sending && (
            <div className="my-4 w-full">
              <div className="h-2 w-full rounded bg-gray-200">
                <div
                  className="h-2 rounded bg-blue-500 transition-all"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
              <div className="mt-1 text-center text-xs text-gray-600">
                {uploadProgress}%
              </div>
            </div>
          )}
          {droppedFile && (
            <div className="mt-4 w-full text-center">
              <span className="mb-2 block">{droppedFile.name}</span>
              <Button
                color="dark"
                className="w-full"
                onClick={async () => {
                  setSending(true);
                  setUploadProgress(0);
                  const formData = new FormData();
                  formData.append("file", droppedFile);

                  try {
                    const res = await axiosInstance.post(
                      `/open-api/v1/s3/upload?folder=temp`,
                      formData,
                      {
                        headers: { "Content-Type": "multipart/form-data" },
                        onUploadProgress: (progressEvent) => {
                          if (progressEvent.total) {
                            setUploadProgress(
                              Math.round(
                                (progressEvent.loaded * 100) /
                                  progressEvent.total,
                              ),
                            );
                          }
                        },
                      },
                    );
                    setFile({
                      url: res.data.data.url,
                      filename: res.data.data.filename,
                    });
                    setShowUploadModal(false);
                    setDroppedFile(null);
                  } catch (err) {
                    alert("Upload failed");
                  } finally {
                    setSending(false);
                    setUploadProgress(0);
                  }
                }}
                disabled={sending}
              >
                {sending ? <Spinner size="sm" /> : "Upload"}
              </Button>
            </div>
          )}
        </div>
      </Modal>

      <Modal
        show={showConfirmModal}
        onClose={() => setShowConfirmModal(false)}
        size="md"
        dismissible
      >
        <div className="p-6">
          <h3 className="mb-4 text-lg font-medium">
            {pendingStatus === 3
              ? "Konfirmasi Tutup Tiket"
              : pendingStatus == 10
                ? "Konfirmasi pending ekspedisi"
                : "Konfirmasi Reopen Tiket"}
          </h3>
          <p className="mb-6">
            {pendingStatus === 3
              ? "Apakah Anda yakin ingin menutup tiket ini?"
              : pendingStatus == 10
                ? "Apakah anda yakin alihkan tiket ke ekspedisi?"
                : "Apakah Anda yakin ingin membuka kembali tiket ini?"}
          </p>
          <div className="flex justify-end gap-2">
            <Button color="gray" onClick={() => setShowConfirmModal(false)}>
              Batal
            </Button>
            <Button
              color={pendingStatus === 3 ? "failure" : "success"}
              onClick={async () => {
                setShowConfirmModal(false);
                await handleStatusUpdate(pendingStatus!);
              }}
              disabled={statusLoading}
            >
              {statusLoading ? <Spinner size="sm" /> : "Ya, Lanjutkan"}
            </Button>
          </div>
        </div>
      </Modal>

      <Modal
        show={isInvalidModalOpen}
        onClose={() => {
          setIsInvalidModalOpen(false);
          setSelectedInvalidCategory(null);
        }}
        size="md"
        dismissible
      >
        <div className="p-6">
          <h3 className="mb-4 text-lg font-medium">Mark Ticket as Invalid</h3>
          <div className="mb-6">
            <Label htmlFor="invalidCategory">Select Invalid Category</Label>
            <select
              id="invalidCategory"
              className="mt-2 block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder-gray-400 dark:focus:border-blue-500 dark:focus:ring-blue-500"
              value={selectedInvalidCategory || ""}
              onChange={(e) =>
                setSelectedInvalidCategory(Number(e.target.value))
              }
            >
              <option value="">Select a category</option>
              {invalidCategories?.data?.map((category: any) => (
                <option key={category.id} value={category.id}>
                  {category.title}
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-2">
            <Button
              color="gray"
              onClick={() => {
                setIsInvalidModalOpen(false);
                setSelectedInvalidCategory(null);
              }}
            >
              Cancel
            </Button>
            <Button
              color="warning"
              onClick={handleInvalidSubmit}
              disabled={!selectedInvalidCategory || isSubmittingInvalid}
            >
              {isSubmittingInvalid ? (
                <div className="flex items-center">
                  <Spinner size="sm" />
                  <span className="ml-2">Submitting...</span>
                </div>
              ) : (
                "Submit"
              )}
            </Button>
          </div>
        </div>
      </Modal>

      <TrackingModal
        isOpen={isTrackingModalOpen}
        onClose={() => setIsTrackingModalOpen(false)}
        deliveryNumber={deliveryNumber}
      />
    </div>
  );
}
