'use client';

export default function DashboardContent({ children }) {
  return (
    <main className="flex-1 min-w-0 min-h-screen flex flex-col overflow-x-hidden">
      {children}
    </main>
  );
}
