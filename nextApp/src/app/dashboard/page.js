'use client';
import Image from 'next/image';

const Dashboard = () => {
  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="border-b px-8 py-5 h-24 flex items-center" style={{ borderColor: 'var(--border)' }}>
        <div className="flex justify-between items-center w-full">
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <div className="flex items-center gap-4">
            <button className="p-2 text-xl rounded-lg transition-colors hover:opacity-70">🔔</button>
            <Image className="rounded-full border-2" style={{ borderColor: 'var(--border)' }} src="/images/profile.jpg" width={46} height={46} alt="profile" />
          </div>
        </div>
      </div>

      <div className="p-8">
        {/* Welcome */}
        <div className="mb-8 p-6 rounded-xl border" style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)' }}>
          <h2 className="text-xl font-semibold mb-1">Welcome back 👋</h2>
          <p style={{ color: 'var(--text-muted)' }}>Here's what's happening with your finances today.</p>
        </div>

        {/* Quick nav cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Budget', icon: '💰', href: '/dashboard/budget', desc: 'Track income & expenses' },
            { label: 'Kitchen', icon: '👨‍🍳', href: '/dashboard/kitchen', desc: 'Manage food & items' },
            { label: 'Study', icon: '🖥', href: '/dashboard/study', desc: 'Track your learning' },
            { label: 'Contacts', icon: '👤', href: '/dashboard/contacts', desc: 'Your contact list' },
          ].map(({ label, icon, href, desc }) => (
            <a
              key={label}
              href={href}
              className="p-5 rounded-xl border transition-all hover:shadow-md hover:-translate-y-0.5"
              style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
            >
              <div className="text-3xl mb-3">{icon}</div>
              <h3 className="font-semibold mb-1">{label}</h3>
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>{desc}</p>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
