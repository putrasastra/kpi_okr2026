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
import { HiSun, HiMoon } from "react-icons/hi";
import { useSession, signOut } from "next-auth/react";

export function NavbarComponent() {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const { data: session, status } = useSession();
  const isDistributor = session?.user?.role === "ROLE_DISTRIBUTOR";

  useEffect(() => {
    setMounted(true);
    setDarkMode(document.documentElement.classList.contains("light"));
  }, []);

  const toggleDarkMode = () => {
    if (document.documentElement.classList.contains("dark")) {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
      setDarkMode(false);
    } else {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
      setDarkMode(true);
    }
  };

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
        {/* Dark Mode Toggle */}
        <button
          onClick={toggleDarkMode}
          className="my-auto mr-5 h-fit w-fit cursor-pointer rounded-full transition-colors duration-200"
          aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
        >
          {darkMode ? (
            <HiSun className="h-6 w-6 text-yellow-300" />
          ) : (
            <HiMoon className="h-6 w-6 text-white" />
          )}
        </button>

        <Dropdown
          arrowIcon={false}
          inline
          label={
            <Avatar
              alt="User settings"
              img={
                session?.user?.image ||
                "https://flowbite.com/docs/images/people/profile-picture-5.jpg"
              }
              rounded
            />
          }
        >
          <DropdownHeader>
            <span className="block text-sm font-semibold uppercase">
              {session?.user?.name || "Loading..."}
            </span>
            <span className="block truncate text-sm font-medium">
              {session?.user?.email || "User"}
            </span>
          </DropdownHeader>
          <DropdownDivider />
          <DropdownItem
            onClick={handleLogout}
            className="flex items-center gap-2"
          >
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
        <Link
          href="/tracking"
          className="relative flex items-center gap-2 py-3"
        >
          <HiOutlineChartBar className="h-5 w-5" />
          Tracking
          {mounted && isActive("/tracking") && (
            <span className="absolute -bottom-2.5 h-1 w-full rounded-full bg-white" />
          )}
        </Link>
        {isDistributor && (
          <div className="group relative">
            <div
              className={`flex cursor-pointer items-center gap-2 py-3 ${
                isActive("/master") ? "relative" : ""
              }`}
            >
              <HiOutlineCog className="h-5 w-5" />
              Master
              {mounted && isActive("/master") && (
                <span className="absolute -bottom-2.5 h-1 w-full rounded-full bg-white" />
              )}
              <svg
                className="ml-1 h-4 w-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </div>
            <div className="invisible absolute left-0 z-50 mt-1 w-48 rounded-md bg-white opacity-0 shadow-lg transition-all duration-300 group-hover:visible group-hover:opacity-100 dark:bg-gray-700">
              <div className="py-1">
                <Link
                  href="/master/campaign"
                  className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 dark:text-white dark:hover:bg-gray-800"
                >
                  Campaign
                </Link>
                <Link
                  href="/master/platform"
                  className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 dark:text-white dark:hover:bg-gray-800"
                >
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
