'use client';

import { Save, Loader2, CheckCircle2 } from 'lucide-react';
import { getLanguageBadge } from '../constants';

export default function FileEditor({
  activeFile,
  fileContent,
  setFileContent,
  onSave,
  saving,
  saveSuccess
}) {
  const lineCount = (fileContent || '').split('\n').length;
  const charCount = (fileContent || '').length;

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden" style={{ background: 'var(--bg)' }}>
      {/* Editor Header Bar */}
      <div
        className="px-4 py-2.5 border-b flex items-center justify-between gap-2 shrink-0 select-none"
        style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}
      >
        <div className="flex items-center gap-2 truncate">
          <span className="font-bold text-xs truncate">{activeFile.name}</span>
          <span
            className="px-2 py-0.5 rounded text-[10px] font-semibold border opacity-75"
            style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}
          >
            {getLanguageBadge(activeFile.name)}
          </span>
          {activeFile.isDrive && (
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-500/10 text-blue-500 border border-blue-500/20">
              Drive Cloud
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {saveSuccess && (
            <span className="flex items-center gap-1 text-[11px] text-emerald-500 font-semibold animate-pulse">
              <CheckCircle2 size={13} />
              <span>Saved</span>
            </span>
          )}

          <button
            onClick={onSave}
            disabled={saving}
            className="px-3 py-1.5 rounded-lg text-xs font-bold transition-all hover:opacity-90 shadow-xs cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
            style={{ background: 'var(--text)', color: 'var(--bg)' }}
            title="Save changes (Ctrl+S)"
          >
            {saving ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
            <span>Save</span>
          </button>
        </div>
      </div>

      {/* Code / Textarea Body with Line Numbers */}
      <div className="flex-1 flex overflow-hidden">
        {/* Line Numbers Gutter */}
        <div
          className="w-12 py-3 border-r select-none shrink-0 overflow-hidden text-right pr-2 text-[11px] font-mono opacity-35 leading-6"
          style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}
        >
          {Array.from({ length: Math.max(lineCount, 25) }).map((_, i) => (
            <div key={i}>{i + 1}</div>
          ))}
        </div>

        {/* Text Area */}
        <textarea
          value={fileContent}
          onChange={(e) => setFileContent(e.target.value)}
          placeholder="Start typing your file content..."
          className="flex-1 p-3 bg-transparent outline-none resize-none font-mono text-xs leading-6 overflow-y-auto whitespace-pre tab-4"
          style={{ color: 'var(--text)' }}
          spellCheck={false}
        />
      </div>

      {/* Editor Status Bar */}
      <div
        className="px-4 py-1.5 border-t flex items-center justify-between text-[11px] opacity-60 font-mono select-none"
        style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}
      >
        <span>{lineCount} lines, {charCount} chars</span>
        <span>UTF-8 • CRLF</span>
      </div>
    </div>
  );
}
