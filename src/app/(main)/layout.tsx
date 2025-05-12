"use client";

import { NavbarComponent } from "@/components/Utilities/navbar";
import { Breadcrumb, BreadcrumbItem, Button } from "flowbite-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  HiHome,
  HiPaperAirplane,
  HiChartBar,
  HiDocumentText,
  HiCurrencyDollar,
  HiOutlinePlusCircle,
  HiPlusCircle,
} from "react-icons/hi";

// Definisi tipe yang lebih baik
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

  const routeInfo: RouteMap = {
    "/home": {
      title: "Dashboard",
      icon: HiHome,
      breadcrumb: ["Dashboard"],
    },
    "/request": {
      title: "Request",
      icon: HiPaperAirplane,
      breadcrumb: ["Dashboard", "Request"],
    },
    "/tracking": {
      title: "Tracking",
      icon: HiChartBar,
      breadcrumb: ["Dashboard", "Tracking"],
    },
    "/laporan": {
      title: "Laporan",
      icon: HiDocumentText,
      breadcrumb: ["Dashboard", "Laporan"],
    },
    "/budget": {
      title: "Budget Management",
      icon: HiCurrencyDollar,
      breadcrumb: ["Dashboard", "Budget Management"],
    },
  };

  const currentRoute = pathname
    ? routeInfo[pathname] || routeInfo["/home"]
    : routeInfo["/home"];

  const breadcrumbItems = currentRoute.breadcrumb;

  return (
    <>
      <div className="bg-primary-500 px-8 shadow transition-colors duration-200 dark:bg-gray-800">
        <NavbarComponent />
      </div>
      <div className="max-w-9xl mx-auto space-y-7 p-8">
        <div className="flex flex-col items-start justify-between gap-5 md:flex-row md:items-center md:gap-0">
          <div className="space-y-2">
            <h1 className="font-poppins text-xl font-semibold text-gray-900 dark:text-white">
              {currentRoute.title}
            </h1>
            <Breadcrumb aria-label="Breadcrumb navigation">
              {breadcrumbItems.map((item: string, index: number) => {
                if (index === 0) {
                  return (
                    <BreadcrumbItem key={index} href="/home" icon={HiHome}>
                      {item}
                    </BreadcrumbItem>
                  );
                } else if (index === breadcrumbItems.length - 1) {
                  return <BreadcrumbItem key={index}>{item}</BreadcrumbItem>;
                } else {
                  const itemPath = Object.keys(routeInfo).find(
                    (path) => routeInfo[path].title === item,
                  );
                  return (
                    <BreadcrumbItem key={index} href={itemPath || "#"}>
                      {item}
                    </BreadcrumbItem>
                  );
                }
              })}
            </Breadcrumb>
          </div>
          {!["/request/input", "/master/campaign", "/master/platform"].includes(
            pathname,
          ) && (
            <Link href="/request/input">
              <Button className="w-full cursor-pointer bg-primary-500 font-normal shadow transition-colors duration-200 hover:bg-primary-600 md:w-fit dark:bg-gray-700 dark:hover:bg-gray-600">
                <HiPlusCircle className="mr-2 h-5 w-5" />
                Buat Request
              </Button>
            </Link>
          )}
        </div>
        {children}
      </div>
    </>
  );
}
