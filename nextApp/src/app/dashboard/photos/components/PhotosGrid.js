'use client';

import { ExternalLink, Download, Loader2, Image as ImageIcon } from 'lucide-react';
import Skeleton from '@/components/Skeleton';

export default function PhotosGrid({
  photos = [],
  loading = false,
  loadingMore = false,
  nextPageToken = null,
  onLoadMore,
  onOpenLightbox
}) {
  if (loading && photos.length === 0) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
        {Array.from({ length: 15 }).map((_, i) => (
          <div key={i} className="aspect-square rounded-2xl overflow-hidden">
            <Skeleton className="w-full h-full" />
          </div>
        ))}
      </div>
    );
  }

  if (photos.length === 0) {
    return (
      <div className="py-24 text-center space-y-3" style={{ color: 'var(--text-muted)' }}>
        <ImageIcon size={44} className="mx-auto opacity-30" />
        <p className="text-sm font-medium">No photos found in this category or album.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
        {photos.map((photo, index) => (
          <div
            key={photo.id || index}
            onClick={() => onOpenLightbox(index)}
            className="group relative aspect-square rounded-2xl overflow-hidden border shadow-2xs hover:shadow-lg transition-all cursor-pointer"
            style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}
          >
            {/* Image display */}
            <img
              src={photo.url}
              alt={photo.filename || 'Google Photo'}
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            />

            {/* Hover overlay metadata */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-3 flex flex-col justify-between text-white text-xs">
              <div className="flex justify-end gap-1.5">
                {photo.productUrl && (
                  <a
                    href={photo.productUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="p-1.5 rounded-full bg-black/50 hover:bg-black/80 backdrop-blur-xs transition-colors"
                    title="Open in Google Photos"
                  >
                    <ExternalLink size={12} />
                  </a>
                )}
                {photo.downloadUrl && (
                  <a
                    href={photo.downloadUrl}
                    download
                    onClick={(e) => e.stopPropagation()}
                    className="p-1.5 rounded-full bg-black/50 hover:bg-black/80 backdrop-blur-xs transition-colors"
                    title="Download Photo"
                  >
                    <Download size={12} />
                  </a>
                )}
              </div>

              <div className="truncate">
                <p className="font-semibold text-xs truncate">{photo.filename || 'Photo'}</p>
                {photo.createdAt && (
                  <p className="text-[10px] opacity-75">
                    {new Date(photo.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                  </p>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination / Load More */}
      {nextPageToken && (
        <div className="flex justify-center pt-4">
          <button
            onClick={onLoadMore}
            disabled={loadingMore}
            className="px-6 py-2.5 rounded-xl border text-xs font-bold transition-all hover:opacity-90 shadow-xs cursor-pointer flex items-center gap-2"
            style={{ background: 'var(--text)', color: 'var(--bg)', borderColor: 'var(--border)' }}
          >
            {loadingMore ? (
              <>
                <Loader2 size={14} className="animate-spin" />
                <span>Loading more...</span>
              </>
            ) : (
              <span>Load More Photos</span>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
