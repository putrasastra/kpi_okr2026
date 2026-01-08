"use client";

import { NavbarComponent } from "@/components/utilities/navbar/navbar";
import { AppProvider } from "@/context/AppContext";
import { useSession } from "next-auth/react";
import { usePathname } from "next/navigation";
import {
  HiChartBar,
  HiCurrencyDollar,
  HiHome,
  HiPaperAirplane,
} from "react-icons/hi";

type RouteInfo = {
  title: string;
  icon: React.ComponentType;
  breadcrumb: string[];
};

type RouteMap = {
  [key: string]: RouteInfo;
};

export default function LayoutWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { data: session } = useSession();

  const routeInfo: RouteMap = {
    "/home": {
      title: "Dashboard",
      icon: HiHome,
      breadcrumb: ["Dashboard"],
    },
    "/request": {
      title: "Request",
      icon: HiPaperAirplane,
      breadcrumb: ["Request"],
    },
    "/tracking": {
      title: "Tracking",
      icon: HiChartBar,
      breadcrumb: ["Tracking"],
    },
    "/budget": {
      title: "Budget",
      icon: HiCurrencyDollar,
      breadcrumb: ["Budget"],
    },
    "/request/input": {
      title: "Request",
      icon: HiCurrencyDollar,
      breadcrumb: ["Request", "Input"],
    },
    "/master/campaign": {
      title: "Master",
      icon: HiCurrencyDollar,
      breadcrumb: ["Master", "Campaign"],
    },
    "/master/platform": {
      title: "Master",
      icon: HiCurrencyDollar,
      breadcrumb: ["Master", "Platform"],
    },
  };

  const currentRoute = pathname
    ? routeInfo[pathname] || routeInfo["/home"]
    : routeInfo["/home"];

  const isAdvertiser = session?.user?.role === "ROLE_ADVERTISER";

  const breadcrumbItems = currentRoute.breadcrumb;

  return (
    <>
      <AppProvider>
        <div className="bg-primary-500 px-8 shadow transition-colors duration-200 dark:bg-gray-800">
          <NavbarComponent />
        </div>
        <div className="max-w-9xl mx-auto space-y-7 md:p-5">{children}</div>
      </AppProvider>
    </>
  );
}
