import { Geist, Geist_Mono } from "next/font/google";
import Providers from "../Providers";
import DashboardContent from "../../components/DashboardContent";
import Sidebar from "../../components/Sidebar";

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
  return (
    <Providers>
      <Sidebar />
      <DashboardContent>{children}</DashboardContent>
    </Providers>
  );
}
