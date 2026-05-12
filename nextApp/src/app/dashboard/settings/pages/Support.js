import React from 'react'

export default function Support() {

  const inputCls = { background: 'var(--input-bg)', color: 'var(--text)', borderColor: 'var(--border)' };
  const cardStyle = { background: 'var(--surface-muted)', borderColor: 'var(--border)' };

  const Input = ({ type = 'text', ...props }) => (
    <input
      type={type}
      className="w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 text-sm"
      style={inputCls}
      {...props}
    />
  );
    return (
        <div>
            <h2 className="text-xl font-semibold mb-5">Help & Support</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                <div className="p-6 border rounded-xl hover:border-[#00B359] hover:bg-black/5 dark:hover:bg-white/5 transition-all cursor-pointer group" style={cardStyle}>
                    <div className="text-4xl mb-4 group-hover:scale-110 transition-transform">📖</div>
                    <h3 className="font-bold text-lg mb-1">Documentation</h3>
                    <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Browse our guides and tutorials to get the most out of Expenso.</p>
                </div>
                <div className="p-6 border rounded-xl hover:border-[#00B359] hover:bg-black/5 dark:hover:bg-white/5 transition-all cursor-pointer group" style={cardStyle}>
                    <div className="text-4xl mb-4 group-hover:scale-110 transition-transform">💬</div>
                    <h3 className="font-bold text-lg mb-1">Community Forum</h3>
                    <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Join the discussion and learn from other Expenso users.</p>
                </div>
            </div>

            <h3 className="font-semibold text-lg mb-4">Contact Us</h3>
            <form className="space-y-5 max-w-xl">
                <div>
                    <label className="block text-sm font-semibold mb-2">Subject</label>
                    <Input placeholder="How can we help?" />
                </div>
                <div>
                    <label className="block text-sm font-semibold mb-2">Message</label>
                    <textarea rows={4} className="w-full border rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-[#00B359] focus:border-transparent text-sm resize-none transition-all" style={inputCls} placeholder="Describe your issue in detail..." />
                </div>
                <button className="bg-[#00B359] hover:bg-green-600 text-white font-bold px-6 py-2.5 rounded-xl text-sm transition-all shadow-[0_4px_14px_0_rgba(0,179,89,0.39)] hover:shadow-[0_6px_20px_rgba(0,179,89,0.23)] mt-2">
                    Send Message
                </button>
            </form>
        </div>
    )
}
