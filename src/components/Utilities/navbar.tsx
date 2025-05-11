"use client";

import {
  Avatar,
  Dropdown,
  DropdownDivider,
  DropdownHeader,
  DropdownItem,
  Navbar,
  NavbarBrand,
  NavbarCollapse,
  NavbarToggle,
} from "flowbite-react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  HiOutlineHome,
  HiOutlinePaperAirplane,
  HiOutlineChartBar,
  HiOutlineDocumentText,
  HiOutlineCog,
  HiOutlineLogout,
} from "react-icons/hi";
import { useSession, signOut } from "next-auth/react";

export function NavbarComponent() {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const { data: session, status } = useSession();
  const isDistributor = session?.user?.role === "ROLE_DISTRIBUTOR";

  useEffect(() => {
    setMounted(true);
  }, []);

  const isActive = (path: string) => {
    if (!mounted) return false;
    return pathname === path || pathname.startsWith(path + "/");
  };

  const handleLogout = async () => {
    await signOut({ callbackUrl: "/login" });
  };

  return (
    <Navbar
      fluid
      className="max-w-9xl font-poppins sticky top-0 z-50 mx-auto bg-transparent text-white"
    >
      <NavbarBrand href="/home">
        <span className="self-center text-xl font-semibold whitespace-nowrap text-white">
          Ads Budget
        </span>
      </NavbarBrand>
      <div className="flex md:order-2">
        <Dropdown
          arrowIcon={false}
          inline
          label={
            <Avatar
              alt="User settings"
              img={session?.user?.image || "https://flowbite.com/docs/images/people/profile-picture-5.jpg"}
              rounded
            />
          }
        >
          <DropdownHeader>
            <span className="block text-sm font-semibold uppercase">{session?.user?.name || "Loading..."}</span>
            <span className="block truncate text-sm font-medium">
              {session?.user?.email || "User"}
            </span>
          </DropdownHeader>
          <DropdownDivider />
          <DropdownItem onClick={handleLogout} className="flex items-center gap-2">
            <HiOutlineLogout className="h-4 w-4" />
            Logout
          </DropdownItem>
        </Dropdown>
        <NavbarToggle className="text-white hover:bg-blue-900" />
      </div>
      <NavbarCollapse>
        <Link href="/home" className="relative flex items-center gap-2 py-3">
          <HiOutlineHome className="h-5 w-5" />
          Home
          {mounted && isActive("/home") && (
            <span className="absolute -bottom-2.5 h-1 w-full rounded-full bg-white" />
          )}
        </Link>
        <Link href="/request" className="relative flex items-center gap-2 py-3">
          <HiOutlinePaperAirplane className="h-5 w-5" />
          Request
          {mounted && isActive("/request") && (
            <span className="absolute -bottom-2.5 h-1 w-full rounded-full bg-white" />
          )}
        </Link>
        <Link href="/tracking" className="relative flex items-center gap-2 py-3">
          <HiOutlineChartBar className="h-5 w-5" />
          Tracking
          {mounted && isActive("/tracking") && (
            <span className="absolute -bottom-2.5 h-1 w-full rounded-full bg-white" />
          )}
        </Link>
        {isDistributor && (
          <div className="relative group">
            <div className={`flex items-center gap-2 py-3 cursor-pointer ${isActive("/master") ? "relative" : ""}`}>
              <HiOutlineCog className="h-5 w-5" />
              Master
              {mounted && isActive("/master") && (
                <span className="absolute -bottom-2.5 h-1 w-full rounded-full bg-white" />
              )}
              <svg className="h-4 w-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
            <div className="absolute left-0 mt-1 w-48 bg-white rounded-md shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 z-50">
              <div className="py-1">
                <Link href="/master/campaign" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                  Campaign
                </Link>
                <Link href="/master/platform" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                  Platform
                </Link>
              </div>
            </div>
          </div>
        )}
      </NavbarCollapse>
    </Navbar>
  );
}
