'use client';

import { Download, Plus, SlidersHorizontal, FileSpreadsheet } from 'lucide-react';
import { exportPDF } from '@/utils/budget/pdfExport';
import { exportCSV } from '@/utils/budget/csvExport';
import { CATEGORIES, MONTHS } from '../constants';

export default function BudgetHeaderActions({
  setShowLimitsModal,
  setPopup,
  filteredEntries,
  sessionFilter,
  yearFilter,
  monthFilter,
  stats,
  limits
}) {
  return (
    <div className="flex gap-2 flex-wrap items-center">
      <button
        className="px-3 py-2 rounded-lg text-sm border border-border text-text-muted transition-colors hover:opacity-70 flex items-center gap-1.5 cursor-pointer"
        onClick={() => setShowLimitsModal(true)}
      >
        <SlidersHorizontal size={14} />
        <span>Set Limits</span>
      </button>

      <button
        className="px-3 py-2 rounded-lg text-sm border border-border text-text-muted transition-colors hover:opacity-70 flex items-center gap-1.5 cursor-pointer"
        onClick={() => exportCSV({ filteredEntries, sessionFilter })}
      >
        <FileSpreadsheet size={14} />
        <span>CSV</span>
      </button>

      <button
        className="px-3 py-2 rounded-lg text-sm border border-border text-text-muted transition-colors hover:opacity-70 flex items-center gap-1.5 cursor-pointer"
        onClick={() => exportPDF({ sessionFilter, yearFilter, monthFilter, MONTHS, CATEGORIES, stats, limits, filteredEntries })}
      >
        <Download size={14} />
        <span>PDF</span>
      </button>

      <button
        className="px-4 py-2 rounded-lg text-sm font-semibold bg-text text-bg transition-all cursor-pointer hover:opacity-90 shadow-xs flex items-center gap-1.5"
        onClick={() => setPopup('AddEntry')}
      >
        <Plus size={15} />
        <span>Add Entry</span>
      </button>
    </div>
  );
}
