import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import type { ReactNode } from "react";
import { I18nProvider } from "@/providers/I18nProvider";
import { MuiProvider } from "@/providers/MuiProvider";
import { ReduxProvider } from "@/providers/ReduxProvider";
import "../styles/tailwind.css";
import "../styles/globals.scss";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Delivery Order",
  description: "Delivery order management platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ReduxProvider>
          {/* <MuiProvider> */}
            <I18nProvider>{children}</I18nProvider>
          {/* </MuiProvider> */}
        </ReduxProvider>
      </body>
    </html>
  );
}
