import Providers from "../Providers";
import DashboardContent from "../../components/DashboardContent";
import Sidebar from "../../components/Sidebar";

export const metadata = {
  title: "Expenso",
  description: "Expenso Dashboard",
};

export default function RootLayout({ children }) {
  return (
    <Providers>
      <div className="flex min-h-screen w-full" style={{ background: 'var(--bg)' }}>
        <Sidebar />
        <DashboardContent>{children}</DashboardContent>
      </div>
    </Providers>
  );
}
