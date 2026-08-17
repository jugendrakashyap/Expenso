'use client';

import React, { useState } from 'react';
import { X, History, Calendar, Clock, Check, RotateCcw, ChevronRight } from 'lucide-react';
import { WEEKDAYS } from '../constants';

export default function TemplateHistoryModal({
  isOpen,
  onClose,
  versions,
  onRestoreVersion,
}) {
  const [selectedVersion, setSelectedVersion] = useState(versions[0] || null);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div
        className="w-full max-w-3xl rounded-3xl border shadow-2xl overflow-hidden flex flex-col max-h-[85vh] animate-in fade-in zoom-in-95 duration-150"
        style={{ background: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--text)' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b shrink-0" style={{ borderColor: 'var(--border)' }}>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl border" style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}>
              <History size={18} />
            </div>
            <div>
              <h3 className="text-base font-bold">Timetable Template Version History</h3>
              <p className="text-xs opacity-60">View previous master timetable templates and historical changes</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl opacity-60 hover:opacity-100 hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {/* Body (Split View) */}
        <div className="flex-1 overflow-hidden grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x" style={{ borderColor: 'var(--border)' }}>
          {/* Left Column: Version List */}
          <div className="p-3 overflow-y-auto space-y-1.5 max-h-[300px] md:max-h-none">
            {versions.length === 0 ? (
              <div className="p-6 text-center text-xs opacity-50 space-y-1">
                <History size={24} className="mx-auto opacity-40 mb-2" />
                <p className="font-bold">No previous versions</p>
                <p className="text-[11px]">When you update your common timetable, previous versions will be archived here automatically.</p>
              </div>
            ) : (
              versions.map((ver) => {
                const isSelected = selectedVersion?.id === ver.id;
                const dateStr = new Date(ver.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

                return (
                  <div
                    key={ver.id}
                    onClick={() => setSelectedVersion(ver)}
                    className={`p-3 rounded-2xl border transition-all cursor-pointer space-y-1 ${
                      isSelected ? 'shadow-xs font-bold' : 'opacity-70 hover:opacity-100 hover:bg-black/5 dark:hover:bg-white/5 border-transparent'
                    }`}
                    style={{
                      background: isSelected ? 'var(--surface-muted)' : 'transparent',
                      borderColor: isSelected ? 'var(--border)' : 'transparent',
                    }}
                  >
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span>Version {ver.versionNumber}</span>
                      <span className="text-[10px] opacity-60 font-mono">{dateStr}</span>
                    </div>
                    <p className="text-[11px] opacity-70 line-clamp-1">{ver.changeNote || 'Schedule snapshot'}</p>
                  </div>
                );
              })
            )}
          </div>

          {/* Right Column: Template Preview */}
          <div className="md:col-span-2 p-5 overflow-y-auto space-y-4">
            {selectedVersion ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div>
                    <h4 className="font-bold text-sm">
                      Version {selectedVersion.versionNumber}: {selectedVersion.changeNote}
                    </h4>
                    <p className="text-xs opacity-60 font-mono">
                      Effective From: {selectedVersion.effectiveFromDate} • Created: {new Date(selectedVersion.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm(`Restore Version ${selectedVersion.versionNumber} as your active master template? Upcoming schedules will adopt it.`)) {
                        onRestoreVersion(selectedVersion.templateData, `Restored Version ${selectedVersion.versionNumber}`);
                        onClose();
                      }
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold hover:bg-black/5 dark:hover:bg-white/10 transition-all shadow-xs cursor-pointer"
                    style={{ borderColor: 'var(--border)', color: 'var(--text)' }}
                  >
                    <RotateCcw size={12} />
                    <span>Restore as Active</span>
                  </button>
                </div>

                {/* Day-by-Day Schedule In This Version */}
                <div className="space-y-3">
                  {WEEKDAYS.map((d) => {
                    const tasks = (selectedVersion.templateData || {})[d.id] || [];
                    if (tasks.length === 0) return null;

                    return (
                      <div key={d.id} className="p-3.5 rounded-2xl border space-y-2" style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)' }}>
                        <div className="flex items-center justify-between">
                          <h5 className="font-bold text-xs">{d.name}</h5>
                          <span className="text-[10px] opacity-60 font-mono">{tasks.length} tasks</span>
                        </div>
                        <div className="space-y-1.5">
                          {tasks.map((task) => (
                            <div key={task.id} className="p-2 rounded-xl border bg-surface flex items-center justify-between gap-2 text-xs" style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}>
                              <span className="font-bold truncate">{task.title}</span>
                              <span className="font-mono text-[10px] opacity-70 shrink-0">{task.time}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="py-16 text-center text-xs opacity-50">
                Select a version from the left panel to preview its schedule.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
