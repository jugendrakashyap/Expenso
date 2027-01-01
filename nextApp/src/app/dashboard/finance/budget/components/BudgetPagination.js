'use client';

export default function BudgetPagination({ page, setPage, totalPages, totalEntries, pageSize = 10 }) {
  if (totalEntries === 0) return null;

  return (
    <div className="flex flex-col sm:flex-row justify-between items-center gap-3">
      <p className="text-sm text-text-muted">
        Showing {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, totalEntries)} of {totalEntries} entries
      </p>
      <div className="flex gap-1 flex-wrap">
        <button
          className="px-3 py-1.5 border border-border text-text rounded-lg text-sm disabled:opacity-40 transition-colors hover:opacity-70 cursor-pointer"
          onClick={() => setPage(p => p - 1)}
          disabled={page === 1}
        >
          Prev
        </button>
        {Array.from({ length: totalPages }, (_, i) => (
          <button
            key={i}
            className={`px-3 py-1.5 border rounded-lg text-sm font-medium transition-colors cursor-pointer ${
              page === i + 1
                ? 'bg-text text-bg border-text shadow-xs'
                : 'border-border text-text hover:opacity-70'
            }`}
            onClick={() => setPage(i + 1)}
          >
            {i + 1}
          </button>
        ))}
        <button
          className="px-3 py-1.5 border border-border text-text rounded-lg text-sm disabled:opacity-40 transition-colors hover:opacity-70 cursor-pointer"
          onClick={() => setPage(p => p + 1)}
          disabled={page === totalPages}
        >
          Next
        </button>
      </div>
    </div>
  );
}
