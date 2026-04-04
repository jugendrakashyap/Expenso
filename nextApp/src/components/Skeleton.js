const S = ({ className = '' }) => (
  <div className={`animate-pulse rounded-lg bg-black/10 dark:bg-white/10 ${className}`} />
);

export const BudgetSkeleton = () => (
  <div className="p-6">
    <div className="flex justify-between items-center mb-6">
      <S className="h-7 w-48" />
      <S className="h-9 w-28" />
    </div>
    <div className="flex flex-wrap gap-4 mb-6">
      {Array(6).fill(0).map((_, i) => (
        <div key={i} className="w-40 p-5 rounded-xl border" style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}>
          <S className="h-3 w-24 mb-3" />
          <S className="h-7 w-20 mb-3" />
          <S className="h-1 w-full" />
        </div>
      ))}
    </div>
    <div className="p-4 rounded-xl border mb-5 flex gap-3 flex-wrap" style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}>
      {Array(4).fill(0).map((_, i) => <S key={i} className="h-9 w-36" />)}
    </div>
    <div className="rounded-xl border overflow-hidden" style={{ borderColor: 'var(--border)' }}>
      <div className="flex gap-4 px-6 py-3" style={{ background: 'var(--surface-muted)', borderBottom: '1px solid var(--border)' }}>
        {['w-8', 'w-20', 'w-20', 'w-28'].map((w, i) => <S key={i} className={`h-3 ${w}`} />)}
      </div>
      {Array(6).fill(0).map((_, i) => (
        <div key={i} className="flex gap-4 px-6 py-4" style={{ borderBottom: '1px solid var(--border)' }}>
          {['w-8', 'w-24', 'w-20', 'w-32'].map((w, j) => <S key={j} className={`h-4 ${w}`} />)}
        </div>
      ))}
    </div>
  </div>
);

export const KitchenSkeleton = () => (
  <div className="p-6">
    <S className="h-7 w-36 mb-6" />
    <div className="flex gap-6 mb-6">
      {Array(2).fill(0).map((_, i) => (
        <div key={i} className="flex-1 p-6 border rounded-xl" style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}>
          <div className="flex justify-between mb-4">
            <S className="h-6 w-32" />
            <S className="h-9 w-20" />
          </div>
          {Array(4).fill(0).map((_, j) => <S key={j} className="h-10 w-full mb-2" />)}
        </div>
      ))}
    </div>
    <div className="p-6 border rounded-xl" style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}>
      <div className="flex justify-between mb-4 pb-4 border-b" style={{ borderColor: 'var(--border)' }}>
        <S className="h-6 w-32" />
        <S className="h-9 w-24" />
      </div>
      <div className="flex gap-3 mb-5">
        <S className="h-9 w-40" />
        {Array(3).fill(0).map((_, i) => <S key={i} className="h-5 w-20" />)}
      </div>
      <div className="flex flex-wrap gap-2">
        {Array(12).fill(0).map((_, i) => <S key={i} className="h-8 w-20" />)}
      </div>
    </div>
  </div>
);

export const StudySkeleton = () => (
  <div className="min-h-screen">
    <div className="border-b px-8 py-4" style={{ borderColor: 'var(--border)' }}>
      <S className="h-7 w-40" />
    </div>
    <div className="flex gap-2 px-4 py-3 border-b flex-wrap" style={{ borderColor: 'var(--border)' }}>
      {Array(6).fill(0).map((_, i) => <S key={i} className="h-8 w-20 rounded-full" />)}
    </div>
    <div className="px-8 py-4">
      <div className="border rounded-xl p-5" style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}>
        <S className="h-6 w-48 mb-4" />
        {Array(5).fill(0).map((_, i) => (
          <div key={i} className="flex items-center gap-3 py-3 border-b" style={{ borderColor: 'var(--border)' }}>
            <S className="h-5 w-5 rounded-full shrink-0" />
            <S className="h-4 flex-1" />
            <S className="h-6 w-16 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  </div>
);

export const ContactsSkeleton = () => (
  <div>
    <div className="sticky top-0 flex items-center justify-between px-6 py-4 border-b" style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}>
      <S className="h-7 w-40" />
      <S className="h-9 w-44" />
    </div>
    <table className="w-full">
      <tbody>
        {Array(10).fill(0).map((_, i) => (
          <tr key={i} className="flex items-center" style={{ borderBottom: '1px solid var(--border)' }}>
            <td className="py-2 pl-4 w-20"><S className="w-12 h-12 rounded-full" /></td>
            <td className="py-2 flex-1"><S className="h-4 w-32" /></td>
            <td className="py-2 flex-1"><S className="h-4 w-28" /></td>
            <td className="py-2 flex-1"><S className="h-4 w-36" /></td>
            <td className="py-2 pr-4"><S className="w-9 h-9 rounded-lg" /></td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);
