'use client';

import { useEffect, useCallback } from 'react';
import { X, ChevronLeft, ChevronRight, Download, ExternalLink } from 'lucide-react';

export default function LightboxModal({
  photo,
  hasPrev,
  hasNext,
  onPrev,
  onNext,
  onClose
}) {
  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && hasPrev) onPrev();
      if (e.key === 'ArrowRight' && hasNext) onNext();
    },
    [onClose, onPrev, onNext, hasPrev, hasNext]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  if (!photo) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md select-none"
      onClick={onClose}
    >
      {/* Top Header bar */}
      <div
        className="absolute top-0 left-0 right-0 p-4 flex items-center justify-between z-10 text-white bg-gradient-to-b from-black/80 to-transparent"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="space-y-0.5 truncate max-w-md">
          <h3 className="font-bold text-sm truncate">{photo.filename || 'Google Photo'}</h3>
          {photo.createdAt && (
            <p className="text-[11px] opacity-75">
              {new Date(photo.createdAt).toLocaleString(undefined, {
                dateStyle: 'medium',
                timeStyle: 'short',
              })}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2">
          {photo.productUrl && (
            <a
              href={photo.productUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors text-white"
              title="Open in Google Photos"
            >
              <ExternalLink size={16} />
            </a>
          )}
          {photo.downloadUrl && (
            <a
              href={photo.downloadUrl}
              download
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors text-white"
              title="Download High-Res"
            >
              <Download size={16} />
            </a>
          )}
          <button
            onClick={onClose}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors text-white ml-2 cursor-pointer"
            title="Close (Esc)"
          >
            <X size={18} />
          </button>
        </div>
      </div>

      {/* Main Image */}
      <div className="relative max-w-[90vw] max-h-[85vh] flex items-center justify-center" onClick={(e) => e.stopPropagation()}>
        <img
          src={photo.fullUrl || photo.url}
          alt={photo.filename || 'Google Photo Lightbox'}
          className="max-w-full max-h-[85vh] object-contain rounded-xl shadow-2xl"
        />
      </div>

      {/* Previous Button */}
      {hasPrev && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onPrev();
          }}
          className="absolute left-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/10 hover:bg-white/25 text-white transition-colors cursor-pointer"
          title="Previous (Left Arrow)"
        >
          <ChevronLeft size={24} />
        </button>
      )}

      {/* Next Button */}
      {hasNext && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onNext();
          }}
          className="absolute right-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/10 hover:bg-white/25 text-white transition-colors cursor-pointer"
          title="Next (Right Arrow)"
        >
          <ChevronRight size={24} />
        </button>
      )}
    </div>
  );
}
