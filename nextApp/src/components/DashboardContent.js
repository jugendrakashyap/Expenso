'use client';
import { useSidebar } from './SidebarContext';

export default function DashboardContent({ children }) {
  const { width, collapsed } = useSidebar();

  return (
    <div
      className="min-h-screen transition-all duration-200"
      style={{ marginLeft: collapsed ? 0 : width, width: `calc(100vw - ${collapsed ? 0 : width}px)` }}
    >
      {children}
    </div>
  );
}
