'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutGrid, Landmark, Wallet } from 'lucide-react';

const TABS = [
  { label: 'Overview', href: '/dashboard/finance', icon: LayoutGrid },
  { label: 'Loans', href: '/dashboard/finance/loans', icon: Landmark },
  { label: 'Budget', href: '/dashboard/finance/budget', icon: Wallet },
];

export default function FinanceTabs() {
  const pathname = usePathname();

  return (
    <div className="inline-flex items-center gap-1 p-1 rounded-xl border border-border bg-surface-muted w-fit">
      {TABS.map(({ label, href, icon: Icon }) => {
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              active
                ? 'bg-text text-bg shadow-xs'
                : 'text-text-muted hover:text-text'
            }`}
          >
            <Icon size={14} />
            <span>{label}</span>
          </Link>
        );
      })}
    </div>
  );
}
