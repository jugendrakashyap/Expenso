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
  if (/union\s*bank/i.test(raw)) return 'Union Bank';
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

  return Array.from(map.entries()).map(([lender, rawItems]) => {
    const items = [...rawItems].sort((a, b) => {
      const dateDiff = new Date(b.startDate || b.createdAt) - new Date(a.startDate || a.createdAt);
      if (dateDiff !== 0) return dateDiff;
      return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
    });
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
  }).sort((a, b) => {
    const order = ['mPokket', 'Axis Bank', 'Union Bank'];
    const idxA = order.indexOf(a.lender);
    const idxB = order.indexOf(b.lender);
    const rankA = idxA === -1 ? order.length : idxA;
    const rankB = idxB === -1 ? order.length : idxB;
    if (rankA !== rankB) return rankA - rankB;
    return b.remainingBalance - a.remainingBalance || a.lender.localeCompare(b.lender);
  });
}

export function parseNoteData(notes) {
  if (!notes) return { fields: [], groups: [] };
  const fields = [];
  const groups = [];

  String(notes)
    .split('•')
    .map((s) => s.trim())
    .filter(Boolean)
    .forEach((section) => {
      const parts = section
        .split('|')
        .map((p) => p.trim())
        .filter(Boolean);

      if (parts.length === 0) return;

      const firstColon = parts[0].indexOf(':');
      const hasGroupHeader =
        parts.length > 1 &&
        firstColon > 0 &&
        firstColon < 30 &&
        parts.slice(1).every((p) => !/^[A-Za-z0-9/().\s-]{1,28}:/.test(p));

      if (hasGroupHeader) {
        const title = parts[0].slice(0, firstColon).trim();
        const firstVal = parts[0].slice(firstColon + 1).trim();
        const items = [firstVal, ...parts.slice(1)].filter(Boolean);
        groups.push({ title, items });
        return;
      }

      parts.forEach((part) => {
        const idx = part.indexOf(':');
        if (idx > 0 && idx < 30) {
          const label = part.slice(0, idx).trim();
          const rawValue = part.slice(idx + 1).trim();
          const parenMatch = rawValue.match(/^([^()]+?)\s*\(([^()]+,[^()]+)\)$/);
          if (parenMatch) {
            fields.push({
              label,
              value: parenMatch[1].trim(),
              subItems: parenMatch[2].split(',').map((x) => x.trim()).filter(Boolean),
            });
          } else {
            fields.push({ label, value: rawValue, subItems: [] });
          }
        } else {
          fields.push({ label: 'Vehicle / Note', value: part, subItems: [] });
        }
      });
    });

  return { fields, groups };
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
