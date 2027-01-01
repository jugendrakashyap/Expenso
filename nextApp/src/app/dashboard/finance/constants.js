export const LOAN_CATEGORIES = ['Education', 'Vehicle', 'Personal', 'Home', 'Other'];

export const LOAN_PRESETS = [
  { name: 'Student Loan', category: 'Education', lender: '' },
  { name: 'TVS Loan', category: 'Vehicle', lender: 'TVS Credit' },
];

export const LOAN_CATEGORY_STYLES = {
  Education: 'bg-blue-500/12 text-blue-600 dark:text-blue-400 border-blue-500/25',
  Vehicle: 'bg-amber-500/12 text-amber-600 dark:text-amber-400 border-amber-500/25',
  Personal: 'bg-purple-500/12 text-purple-600 dark:text-purple-400 border-purple-500/25',
  Home: 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 border-emerald-500/25',
  Other: 'bg-neutral-500/12 text-neutral-600 dark:text-neutral-400 border-neutral-500/25',
};

export const STATUS_STYLES = {
  Paid: 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 border-emerald-500/25',
  Pending: 'bg-amber-500/12 text-amber-600 dark:text-amber-400 border-amber-500/25',
  Overdue: 'bg-red-500/12 text-red-600 dark:text-red-400 border-red-500/25',
  Active: 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 border-emerald-500/25',
  Closed: 'bg-neutral-500/12 text-neutral-600 dark:text-neutral-400 border-neutral-500/25',
};

export function formatINR(value) {
  return `₹${Math.round(Number(value) || 0).toLocaleString('en-IN')}`;
}

export function formatShortDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function toInputDate(dateStr) {
  if (!dateStr) return new Date().toISOString().slice(0, 10);
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return new Date().toISOString().slice(0, 10);
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-');
}

export function calculateEmi(principal, annualRate, tenureMonths) {
  const P = Number(principal) || 0;
  const n = Math.max(1, Math.round(Number(tenureMonths) || 1));
  const r = (Number(annualRate) || 0) / 12 / 100;
  if (P <= 0) return 0;
  if (r === 0) return Math.round((P / n) * 100) / 100;
  const factor = Math.pow(1 + r, n);
  return Math.round(((P * r * factor) / (factor - 1)) * 100) / 100;
}

export function getLenderKey(loan) {
  const raw = String(loan?.lender || '').trim();
  if (!raw) return 'Other';
  if (/mpokket/i.test(raw)) return 'mPokket';
  if (/axis/i.test(raw)) return 'Axis Bank';
  if (/tvs/i.test(raw)) return 'TVS Credit';
  return raw;
}

export function groupLoansByLender(loans = []) {
  const map = new Map();
  loans.forEach((loan) => {
    const key = getLenderKey(loan);
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(loan);
  });

  return Array.from(map.entries()).map(([lender, items]) => {
    const active = items.filter((l) => l.status !== 'Closed');
    const totalBorrowed = items.reduce((s, l) => s + (Number(l.principal) || 0), 0);
    const principalPaid = items.reduce((s, l) => s + (Number(l.stats?.principalPaid) || 0), 0);
    const totalPaid = items.reduce((s, l) => s + (Number(l.stats?.totalPaid) || 0), 0);
    const remainingBalance = active.reduce((s, l) => s + (Number(l.stats?.remainingBalance) || 0), 0);
    const monthlyEmi = active.reduce((s, l) => s + (Number(l.emiAmount) || 0), 0);
    const overdueCount = active.reduce((s, l) => s + (Number(l.stats?.overdueCount) || 0), 0);
    const repaidPct = totalBorrowed > 0 ? Math.min(100, Math.round((principalPaid / totalBorrowed) * 100)) : 0;

    let nextDue = null;
    active.forEach((l) => {
      const candidate = l.stats?.nextDue;
      if (candidate?.dueDate) {
        if (!nextDue || new Date(candidate.dueDate) < new Date(nextDue.dueDate)) {
          nextDue = { ...candidate, loanName: l.name, loanId: l._id };
        }
      }
    });

    return {
      lender,
      loans: items,
      activeCount: active.length,
      closedCount: items.length - active.length,
      totalBorrowed,
      principalPaid,
      totalPaid,
      remainingBalance,
      monthlyEmi,
      overdueCount,
      repaidPct,
      nextDue,
    };
  }).sort((a, b) => b.remainingBalance - a.remainingBalance || a.lender.localeCompare(b.lender));
}

export function getAuthHeaders(session) {
  let token = session?.appToken || session?.accessToken || null;
  if (!token && typeof window !== 'undefined') {
    token = localStorage.getItem('token');
  }
  return {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  };
}
