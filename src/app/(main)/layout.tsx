"use client";

import { NavbarComponent } from "@/components/utilities/navbar/navbar";
import { Breadcrumb, BreadcrumbItem, Button } from "flowbite-react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  HiHome,
  HiPaperAirplane,
  HiChartBar,
  HiDocumentText,
  HiCurrencyDollar,
  HiPlusCircle,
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
      <div className="bg-primary-500 px-8 shadow transition-colors duration-200 dark:bg-gray-800">
        <NavbarComponent />
      </div>
      <div className="max-w-9xl mx-auto space-y-7 p-4 md:p-8">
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
          {isAdvertiser &&
            ![
              "/request/input",
              "/master/campaign",
              "/master/platform",
            ].includes(pathname) && (
              <Link href="/request/input">
                <Button className="bg-primary-500 hover:bg-primary-600 w-full cursor-pointer font-normal shadow transition-colors duration-200 md:w-fit dark:bg-gray-700 dark:hover:bg-gray-600">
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
