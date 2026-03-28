'use client';
import Image from 'next/image';

const Dashboard = () => {
  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="border-b px-4 md:px-8 py-5 h-16 md:h-24 flex items-center" style={{ borderColor: 'var(--border)' }}>
        <div className="flex justify-between items-center w-full">
          <h1 className="text-xl md:text-3xl font-bold pl-12 md:pl-0">Dashboard</h1>
          <div className="flex items-center gap-3">
            <button className="p-2 text-xl rounded-lg transition-colors hover:opacity-70">🔔</button>
            <Image className="rounded-full border-2" style={{ borderColor: 'var(--border)' }} src="/images/profile.jpg" width={40} height={40} alt="profile" />
          </div>
        </div>
      </div>

      <div className="p-4 md:p-8">
        {/* Welcome */}
        <div className="mb-6 p-5 rounded-xl border" style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)' }}>
          <h2 className="text-lg md:text-xl font-semibold mb-1">Welcome back 👋</h2>
          <p className="text-sm md:text-base" style={{ color: 'var(--text-muted)' }}>Here's what's happening with your finances today.</p>
        </div>

        {/* Quick nav cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
          {[
            { label: 'Budget', icon: '💰', href: '/dashboard/budget', desc: 'Track income & expenses' },
            { label: 'Kitchen', icon: '👨‍🍳', href: '/dashboard/kitchen', desc: 'Manage food & items' },
            { label: 'Study', icon: '🖥', href: '/dashboard/study', desc: 'Track your learning' },
            { label: 'Contacts', icon: '👤', href: '/dashboard/contacts', desc: 'Your contact list' },
          ].map(({ label, icon, href, desc }) => (
            <a
              key={label}
              href={href}
              className="p-4 md:p-5 rounded-xl border transition-all hover:shadow-md hover:-translate-y-0.5"
              style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
            >
              <div className="text-2xl md:text-3xl mb-2 md:mb-3">{icon}</div>
              <h3 className="font-semibold mb-1 text-sm md:text-base">{label}</h3>
              <p className="text-xs md:text-sm" style={{ color: 'var(--text-muted)' }}>{desc}</p>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
