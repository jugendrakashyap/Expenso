'use client';

import { FileText, ExternalLink, Download, Eye } from 'lucide-react';
import { getFileIcon } from '../constants';

export default function FilePreview({ activeFile }) {
  const isPdf = activeFile.mimeType === 'application/pdf' || (activeFile.name || '').toLowerCase().endsWith('.pdf');
  const isImage = (activeFile.mimeType || '').startsWith('image/');

  if (isPdf && activeFile.id) {
    return (
      <div className="flex-1 flex flex-col h-full" style={{ background: 'var(--bg)' }}>
        {/* PDF Top Bar */}
        <div
          className="px-4 py-2.5 border-b flex items-center justify-between gap-2 shrink-0 select-none"
          style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}
        >
          <div className="flex items-center gap-2 truncate">
            <FileText size={16} className="text-red-500 shrink-0" />
            <span className="font-bold text-xs truncate">{activeFile.name}</span>
            <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-red-500/10 text-red-500 border border-red-500/20">
              PDF Document
            </span>
          </div>

          <div className="flex items-center gap-2">
            {activeFile.webViewLink && (
              <a
                href={activeFile.webViewLink}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-lg border text-xs font-semibold hover:bg-black/5 flex items-center gap-1.5"
                style={{ borderColor: 'var(--border)', color: 'var(--text)' }}
              >
                <span>Open in Drive</span>
                <ExternalLink size={12} />
              </a>
            )}
            {activeFile.webContentLink && (
              <a
                href={activeFile.webContentLink}
                download
                className="px-3 py-1.5 rounded-lg text-xs font-bold shadow-xs flex items-center gap-1.5"
                style={{ background: 'var(--text)', color: 'var(--bg)' }}
              >
                <Download size={13} />
                <span>Download</span>
              </a>
            )}
          </div>
        </div>

        {/* Embedded Interactive PDF Viewer */}
        <div className="flex-1 w-full h-full relative bg-neutral-900">
          <iframe
            src={`https://drive.google.com/file/d/${activeFile.id}/preview`}
            title={activeFile.name}
            className="w-full h-full border-none"
            allow="autoplay"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4" style={{ background: 'var(--bg)', color: 'var(--text)' }}>
      <div className="p-4 rounded-2xl border" style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}>
        {getFileIcon(activeFile)}
      </div>

      <div className="space-y-1 max-w-sm">
        <h3 className="font-bold text-sm truncate">{activeFile.name}</h3>
        <p className="text-xs opacity-60">
          {activeFile.mimeType || 'Binary File'} • {activeFile.size ? `${Math.round(activeFile.size / 1024)} KB` : 'Cloud File'}
        </p>
      </div>

      <div className="flex items-center gap-2">
        {activeFile.webViewLink && (
          <a
            href={activeFile.webViewLink}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 rounded-xl text-xs font-bold border hover:bg-black/5 flex items-center gap-2"
            style={{ borderColor: 'var(--border)', color: 'var(--text)' }}
          >
            <span>View on Web</span>
            <ExternalLink size={13} />
          </a>
        )}
        {activeFile.webContentLink && (
          <a
            href={activeFile.webContentLink}
            download
            className="px-4 py-2 rounded-xl text-xs font-bold shadow-xs flex items-center gap-2"
            style={{ background: 'var(--text)', color: 'var(--bg)' }}
          >
            <Download size={13} />
            <span>Download File</span>
          </a>
        )}
      </div>
    </div>
  );
}
