import type { Metadata } from "next";
import { Poppins, Roboto } from "next/font/google";
import "./globals.css";
import { ThemeModeScript } from "flowbite-react";
import { TanstackProviders } from "@/components/providers/tanstack-providers";
import ThemeProviders from "@/components/providers/theme-providers";
import { Toaster } from "react-hot-toast";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
  display: "swap",
  variable: "--font-poppins",
});

const roboto = Roboto({
  subsets: ["latin"],
  weight: ["100", "300", "400", "500", "700", "900"],
  display: "swap",
  variable: "--font-roboto",
});

export const metadata: Metadata = {
  title: "Budget Ads",
  description: "Management Budget Ads",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html suppressHydrationWarning>
      <head>
        <ThemeModeScript />
      </head>
      <body className={`${roboto.variable} ${poppins.variable}`}>
        <ThemeProviders>
          <main className="min-h-screen bg-gray-100 transition-colors duration-200 dark:bg-gray-900">
            <TanstackProviders>
              <Toaster position="top-center" reverseOrder={false} />
              {children}
            </TanstackProviders>
          </main>
        </ThemeProviders>
      </body>
    </html>
  );
}
