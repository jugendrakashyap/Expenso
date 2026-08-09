import { Geist, Geist_Mono } from "next/font/google";
import "./global.css";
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
  let isLoggedIn = false;
  return (
    <html lang="en" className="light">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased flex flex-col min-h-screen w-full`}
      >
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
