import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Sidebar from "../components/Sidebar";
// import { useState } from "react";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Expenso",
  description: "Expenso Dashboard",
};

export default function RootLayout({ children }) {
  // const [isLoggedIn, setIsLoggedIn] = useState(false);
  let isLoggedIn = true;
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased flex`}
      >
        {isLoggedIn === false ? null : <Sidebar />}
        <main className="w-full ml-64">
          {children}
        </main>
      </body>
    </html>
  );
}
