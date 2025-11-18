import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Sidebar from "../components/Sidebar";
import Providers from "./Providers";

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
  let isLoggedIn = true;
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased flex`}
      >
        <Providers>
          {isLoggedIn === false ? null : <Sidebar />}
          <div className="w-full ml-64">
            {children}
          </div>
        </Providers>
      </body>
    </html>
  );
}
