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
  HiHome,
  HiMoon,
  HiOutlineLogout,
  HiOutlineShoppingCart,
  HiOutlineTicket,
  HiSun,
} from "react-icons/hi";

export function NavbarComponent() {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const { theme, setTheme } = useTheme();
  const { data: session } = useSession();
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
        <a
          href="https://sso.sastro.id/menu"
          className="my-auto mr-5 h-fit w-fit cursor-pointer rounded-full transition-colors duration-200"
          aria-label="Menu"
        >
          <HiHome className="h-7 w-7 text-white" />
        </a>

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
        {session?.user.role != "ROLE_EKSPEDISI" && (
          <>
            <Link
              href="/sales"
              className={`relative flex items-center gap-2 px-2 py-3 ${
                isActive("/sales")
                  ? "rounded-md bg-white/25 md:bg-transparent md:px-0 dark:bg-blue-700/25 md:dark:bg-transparent"
                  : ""
              }`}
            >
              <HiOutlineShoppingCart className="h-5 w-5" />
              Sales
              {mounted && isActive("/sales") && (
                <span className="absolute -bottom-2.5 hidden h-1 w-full rounded-full bg-white md:block" />
              )}
            </Link>
            <Link
              href="/ticket-category"
              className={`relative flex items-center gap-2 px-2 py-3 ${
                isActive("/ticket-category")
                  ? "rounded-md bg-white/25 md:bg-transparent md:px-0 dark:bg-blue-700/25 md:dark:bg-transparent"
                  : ""
              }`}
            >
              <HiOutlineTicket className="h-5 w-5" />
              Kategori Ticket
              {mounted && isActive("/ticket-category") && (
                <span className="absolute -bottom-2.5 hidden h-1 w-full rounded-full bg-white md:block" />
              )}
            </Link>

            <Link
              href="/ticket-invalid-category"
              className={`relative flex items-center gap-2 px-2 py-3 ${
                isActive("/ticket-invalid-category")
                  ? "rounded-md bg-white/25 md:bg-transparent md:px-0 dark:bg-blue-700/25 md:dark:bg-transparent"
                  : ""
              }`}
            >
              <HiOutlineTicket className="h-5 w-5" />
              Kategori Invalid Ticket
              {mounted && isActive("/ticket-invalid-category") && (
                <span className="absolute -bottom-2.5 hidden h-1 w-full rounded-full bg-white md:block" />
              )}
            </Link>
          </>
        )}

        <Link
          href="/ticket"
          className={`relative flex items-center gap-2 px-2 py-3 ${
            isActive("/ticket")
              ? "rounded-md bg-white/25 md:bg-transparent md:px-0 dark:bg-blue-700/25 md:dark:bg-transparent"
              : ""
          }`}
        >
          <HiOutlineTicket className="h-5 w-5" />
          Ticket
          {mounted && isActive("/ticket") && (
            <span className="absolute -bottom-2.5 hidden h-1 w-full rounded-full bg-white md:block" />
          )}
        </Link>
      </NavbarCollapse>
    </Navbar>
  );
}
