'use client';
import { useSidebar } from './SidebarContext';

export default function PageHeader({ title, children }) {
  const { collapsed } = useSidebar();
  return (
    <div className="flex items-center justify-between">
      <h1 className={`text-2xl font-bold ${collapsed ? 'pl-10 md:pl-10' : 'pl-0'}`}>{title}</h1>
      {children}
    </div>
  );
}
