'use client';

import { FolderHeart, ExternalLink, ArrowLeft } from 'lucide-react';
import Skeleton from '@/components/Skeleton';

export default function AlbumsGrid({
  albums = [],
  loading = false,
  onSelectAlbum
}) {
  if (loading && albums.length === 0) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="aspect-square rounded-2xl overflow-hidden">
            <Skeleton className="w-full h-full" />
          </div>
        ))}
      </div>
    );
  }

  if (albums.length === 0) {
    return (
      <div className="py-24 text-center space-y-3" style={{ color: 'var(--text-muted)' }}>
        <FolderHeart size={44} className="mx-auto opacity-30" />
        <p className="text-sm font-medium">No Google Photos albums found.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
      {albums.map((album) => (
        <div
          key={album.id}
          onClick={() => onSelectAlbum(album)}
          className="group relative aspect-square rounded-2xl overflow-hidden border shadow-2xs hover:shadow-lg transition-all cursor-pointer flex flex-col justify-end"
          style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}
        >
          {album.coverPhotoUrl ? (
            <img
              src={album.coverPhotoUrl}
              alt={album.title}
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-black/5 dark:bg-white/5">
              <FolderHeart size={36} className="opacity-30" />
            </div>
          )}

          <div className="relative z-10 p-3 bg-gradient-to-t from-black/80 via-black/40 to-transparent text-white">
            <h4 className="font-bold text-xs truncate">{album.title}</h4>
            <p className="text-[10px] opacity-75">{album.mediaItemsCount} photos</p>
          </div>
        </div>
      ))}
    </div>
  );
}
