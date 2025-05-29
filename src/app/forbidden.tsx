"use client";

import { Button } from "flowbite-react";
import { useSearchParams } from "next/navigation";
import { IoAlertCircleOutline } from "react-icons/io5";

export default function Forbidden() {
  const searchParams = useSearchParams();
  const message =
    searchParams.get("message") ||
    "You do not have permission to access this resource.";

  return (
    <div className="flex h-screen w-full flex-col items-center justify-center gap-4 bg-gray-50 dark:bg-gray-900">
      <div className="flex flex-col items-center gap-2 text-center">
        <IoAlertCircleOutline className="h-16 w-16 text-red-500" />
        <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
          Access Denied
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-400">{message}</p>
        <p className="text-sm text-gray-500 dark:text-gray-500">
          Error Code: 403
        </p>
      </div>
      <div className="flex gap-4">
        <Button color="light" onClick={() => (window.location.href = "/")}>
          Go to Home
        </Button>
        <Button onClick={() => window.location.reload()}>Try Again</Button>
      </div>
    </div>
  );
}
