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
import { signOut, useSession } from "next-auth/react";
import { useTheme } from "next-themes";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  HiMoon,
  HiOutlineBriefcase,
  HiOutlineChartBar,
  HiOutlineCog,
  HiOutlineHome,
  HiOutlineLogout,
  HiOutlinePaperAirplane,
  HiSun,
} from "react-icons/hi";

export function NavbarComponent() {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const { theme, setTheme } = useTheme();
  const { data: session } = useSession();
  const isAdmin = session?.user?.role === "ROLE_ADMIN";
  const isDistributorORPiutang =
    session?.user?.role === "ROLE_DISTRIBUTOR" ||
    session?.user?.role === "ROLE_PIUTANG";

  const [masterMenuOpen, setMasterMenuOpen] = useState(false);

  const isActive = (path: string) => {
    return pathname === path || pathname.startsWith(path + "/");
  };

  const handleLogout = async () => {
    await signOut({ callbackUrl: "/login" });
  };

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return null;
  }

  return (
    <Navbar
      fluid
      className="max-w-9xl font-poppins sticky top-0 z-50 mx-auto bg-transparent text-white dark:bg-transparent"
    >
      <NavbarBrand href="/home">
        <Image
          src="/logo.png"
          alt="logo"
          width={40}
          height={40}
          className="h-auto w-16 md:w-20 lg:w-24"
          priority
        />
      </NavbarBrand>
      <div className="flex md:order-2">
        {/* Dark Mode Toggle */}
        <button
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className="my-auto mr-5 h-fit w-fit cursor-pointer rounded-full transition-colors duration-200"
          aria-label={
            theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
          }
        >
          {theme === "dark" ? (
            <HiSun className="h-7 w-7 text-yellow-300" />
          ) : (
            <HiMoon className="h-7 w-7 text-white" />
          )}
        </button>

        <Dropdown
          arrowIcon={false}
          inline
          label={
            <Avatar
              alt={session?.user?.name || "User"}
              img={
                session?.user?.image ||
                `https://ui-avatars.com/api/?name=${session?.user?.name}`
              }
              rounded
            />
          }
        >
          <DropdownHeader>
            <div>
              <div className="flex items-start space-x-3">
                <Avatar
                  alt={session?.user?.name || "User"}
                  img={
                    session?.user?.image ||
                    `https://ui-avatars.com/api/?name=${session?.user?.name}`
                  }
                  size="sm"
                  rounded
                />
                <div className="space-y-0.5 text-left">
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    {session?.user?.name || "Loading..."}
                  </p>
                  <p className="max-w-[150px] truncate text-xs font-normal text-gray-500 dark:text-gray-400">
                    {session?.user?.email || "User"}
                  </p>

                  <div>
                    <span className="text-primary-800 dark:bg-primary-500 mt-1 inline-flex items-center rounded-full bg-blue-100 px-2.5 py-1 text-xs font-medium dark:text-white">
                      {session?.user?.role}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </DropdownHeader>

          <DropdownDivider />

          <DropdownItem
            onClick={handleLogout}
            className="flex items-center gap-2 text-red-600 hover:bg-red-50 dark:text-white dark:hover:bg-gray-700"
          >
            <HiOutlineLogout className="h-4 w-4" />
            Logout
          </DropdownItem>
        </Dropdown>
        <NavbarToggle className="ml-5 text-white hover:bg-blue-900" />
      </div>
      <NavbarCollapse>
        <Link
          href="/home"
          className={`relative flex items-center gap-2 px-2 py-3 ${
            isActive("/home")
              ? "rounded-md bg-white/25 md:bg-transparent md:px-0 dark:bg-blue-700/25 md:dark:bg-transparent"
              : ""
          }`}
        >
          <HiOutlineHome className="h-5 w-5" />
          Home
          {mounted && isActive("/home") && (
            <span className="absolute -bottom-2.5 hidden h-1 w-full rounded-full bg-white md:block" />
          )}
        </Link>
        <Link
          href="/request"
          className={`relative flex items-center gap-2 px-2 py-3 ${
            isActive("/request")
              ? "rounded-md bg-white/25 md:bg-transparent md:px-0 dark:bg-blue-700/25 md:dark:bg-transparent"
              : ""
          }`}
        >
          <HiOutlinePaperAirplane className="h-5 w-5" />
          Request
          {mounted && isActive("/request") && (
            <span className="absolute -bottom-2.5 hidden h-1 w-full rounded-full bg-white md:block" />
          )}
        </Link>
        <Link
          href="/tracking"
          className={`relative flex items-center gap-2 px-2 py-3 ${
            isActive("/tracking")
              ? "rounded-md bg-white/25 md:bg-transparent md:px-0 dark:bg-blue-700/25 md:dark:bg-transparent"
              : ""
          }`}
        >
          <HiOutlineChartBar className="h-5 w-5" />
          Tracking
          {mounted && isActive("/tracking") && (
            <span className="absolute -bottom-2.5 hidden h-1 w-full rounded-full bg-white md:block" />
          )}
        </Link>

        {isDistributorORPiutang && (
          <Link
            href="/budget"
            className={`relative flex items-center gap-2 px-2 py-3 ${
              isActive("/budget")
                ? "rounded-md bg-white/25 md:bg-transparent md:px-0 dark:bg-blue-700/25 md:dark:bg-transparent"
                : ""
            }`}
          >
            <HiOutlineBriefcase className="h-5 w-5" />
            Budget
            {mounted && isActive("/budget") && (
              <span className="absolute -bottom-2.5 hidden h-1 w-full rounded-full bg-white md:block" />
            )}
          </Link>
        )}

        {isAdmin && (
          <div
            className="relative"
            onMouseEnter={() =>
              window.innerWidth > 768 && setMasterMenuOpen(true)
            }
            onMouseLeave={() =>
              window.innerWidth > 768 && setMasterMenuOpen(false)
            }
          >
            <div
              className={`flex cursor-pointer items-center gap-2 px-2 py-3 ${
                isActive("/master")
                  ? "rounded-md bg-white/25 md:bg-transparent md:px-0 dark:bg-blue-700/25 md:dark:bg-transparent"
                  : ""
              }`}
              onClick={() => {
                setMasterMenuOpen(!masterMenuOpen);
              }}
            >
              <HiOutlineCog className="h-5 w-5" />
              Master
              {mounted && isActive("/master") && (
                <span className="absolute -bottom-2.5 hidden h-1 w-full rounded-full bg-white md:block" />
              )}
              <svg
                className={`ml-1 h-4 w-4 transition-transform duration-200 ${
                  masterMenuOpen ? "rotate-180" : ""
                }`}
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
            <div
              className={`${
                masterMenuOpen
                  ? "visible opacity-100"
                  : "invisible opacity-0 md:group-hover:visible md:group-hover:opacity-100"
              } mobile:relative mobile:w-full absolute left-0 z-50 mt-1 w-48 rounded-md bg-white shadow-lg transition-all duration-300 md:left-0 dark:bg-gray-700`}
            >
              <div className="py-1">
                <Link
                  href="/master/campaign"
                  className={`block px-4 py-2 text-sm transition-colors ${
                    isActive("/master/campaign")
                      ? "text-primary-700 bg-blue-100 dark:bg-gray-600 dark:text-white"
                      : "text-gray-700 hover:bg-gray-100 dark:text-white dark:hover:bg-gray-800"
                  }`}
                  onClick={() => setMasterMenuOpen(false)}
                >
                  Campaign
                </Link>
                <Link
                  href="/master/platform"
                  className={`block px-4 py-2 text-sm transition-colors ${
                    isActive("/master/platform")
                      ? "text-primary-700 bg-blue-100 dark:bg-gray-600 dark:text-white"
                      : "text-gray-700 hover:bg-gray-100 dark:text-white dark:hover:bg-gray-800"
                  }`}
                  onClick={() => setMasterMenuOpen(false)}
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
