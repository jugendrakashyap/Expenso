'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useSession, signIn, signOut } from 'next-auth/react';
import PageHeader from '@/components/PageHeader';
import {
  Image as ImageIcon,
  FolderHeart,
  RefreshCw,
  ExternalLink,
  Download,
  X,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Layers,
  ArrowLeft,
  CheckSquare
} from 'lucide-react';

const CATEGORIES = [
  { key: 'ALL', label: 'All Photos' },
  { key: 'PEOPLE', label: 'People' },
  { key: 'LANDSCAPES', label: 'Nature & Landscapes' },
  { key: 'FOOD', label: 'Food & Meals' },
  { key: 'DOCUMENTS', label: 'Documents' },
  { key: 'TRAVEL', label: 'Travel' },
  { key: 'CITYSCAPES', label: 'Cityscapes' },
];

const SAMPLE_LOCAL_PHOTOS = [
  {
    id: 'sample_1',
    url: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=600&auto=format&fit=crop&q=80',
    fullUrl: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1800&auto=format&fit=crop&q=80',
    filename: 'mountain_landscape.jpg',
    createdAt: new Date().toISOString(),
    category: 'LANDSCAPES',
  },
  {
    id: 'sample_2',
    url: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=600&auto=format&fit=crop&q=80',
    fullUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=1800&auto=format&fit=crop&q=80',
    filename: 'portrait_session.jpg',
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    category: 'PEOPLE',
  },
  {
    id: 'sample_3',
    url: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600&auto=format&fit=crop&q=80',
    fullUrl: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=1800&auto=format&fit=crop&q=80',
    filename: 'delicious_pizza.jpg',
    createdAt: new Date(Date.now() - 172800000).toISOString(),
    category: 'FOOD',
  },
  {
    id: 'sample_4',
    url: 'https://images.unsplash.com/photo-1477959858617-67f30bc75b82?w=600&auto=format&fit=crop&q=80',
    fullUrl: 'https://images.unsplash.com/photo-1477959858617-67f30bc75b82?w=1800&auto=format&fit=crop&q=80',
    filename: 'city_skyline_night.jpg',
    createdAt: new Date(Date.now() - 259200000).toISOString(),
    category: 'CITYSCAPES',
  },
  {
    id: 'sample_5',
    url: 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=600&auto=format&fit=crop&q=80',
    fullUrl: 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=1800&auto=format&fit=crop&q=80',
    filename: 'road_trip_travel.jpg',
    createdAt: new Date(Date.now() - 345600000).toISOString(),
    category: 'TRAVEL',
  },
  {
    id: 'sample_6',
    url: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=600&auto=format&fit=crop&q=80',
    fullUrl: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=1800&auto=format&fit=crop&q=80',
    filename: 'modern_architecture.jpg',
    createdAt: new Date(Date.now() - 432000000).toISOString(),
    category: 'CITYSCAPES',
  },
];

export default function PhotosPage() {
  const { data: session, status } = useSession();
  const isAuthenticatedGoogle = Boolean(session?.accessToken);

  // Tab mode: 'photos' | 'albums'
  const [tabMode, setTabMode] = useState('photos');
  const [activeCategory, setActiveCategory] = useState('ALL');

  // Media state
  const [photos, setPhotos] = useState([]);
  const [nextPageToken, setNextPageToken] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [reauthNeeded, setReauthNeeded] = useState(false);
  const [reauthDetail, setReauthDetail] = useState('');
  const [activeTokenScopes, setActiveTokenScopes] = useState('');

  // Albums state
  const [albums, setAlbums] = useState([]);
  const [selectedAlbum, setSelectedAlbum] = useState(null);
  const [albumsLoading, setAlbumsLoading] = useState(false);

  // Lightbox / Fullscreen Modal
  const [lightboxIndex, setLightboxIndex] = useState(null);

  // Fetch Google Photos
  const fetchPhotos = useCallback(async (cat = activeCategory, token = '', albumId = selectedAlbum?.id) => {
    if (!session?.accessToken) {
      if (cat === 'ALL') setPhotos(SAMPLE_LOCAL_PHOTOS);
      else setPhotos(SAMPLE_LOCAL_PHOTOS.filter(p => p.category === cat));
      return;
    }

    const isNextPage = Boolean(token && typeof token === 'string' && token.trim());

    if (!isNextPage) {
      setLoading(true);
    } else {
      setLoadingMore(true);
    }
    setReauthNeeded(false);

    try {
      const params = new URLSearchParams();
      if (isNextPage) params.set('pageToken', token.trim());
      if (cat && cat !== 'ALL') params.set('category', cat);
      if (albumId) params.set('albumId', albumId);

      const res = await fetch(`/api/photos?${params.toString()}`);
      const data = await res.json();

      if (data.photos !== undefined) {
        if (isNextPage) {
          setPhotos(prev => [...prev, ...(data.photos || [])]);
        } else {
          setPhotos(data.photos || []);
        }
        setNextPageToken(data.nextPageToken || null);
        setReauthNeeded(false);
      } else if (!res.ok) {
        setReauthNeeded(true);
        setReauthDetail(data.detail || data.error || 'Error loading photos');
        setActiveTokenScopes(data.tokenScopes || '');
        return;
      }
    } catch (err) {
      console.error('Fetch photos error:', err);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [session?.accessToken, activeCategory, selectedAlbum]);

  // Fetch Albums
  const fetchAlbums = useCallback(async () => {
    if (!session?.accessToken) return;
    setAlbumsLoading(true);
    try {
      const res = await fetch('/api/photos/albums');
      const data = await res.json();
      if (res.ok) setAlbums(data.albums || []);
    } catch (e) {
      console.error('Fetch albums error:', e);
    } finally {
      setAlbumsLoading(false);
    }
  }, [session?.accessToken]);

  useEffect(() => {
    if (status !== 'loading') {
      if (tabMode === 'photos') {
        fetchPhotos(activeCategory, '', selectedAlbum?.id);
      } else if (tabMode === 'albums') {
        fetchAlbums();
      }
    }
  }, [status, tabMode, activeCategory, selectedAlbum, fetchPhotos, fetchAlbums]);

  // Lightbox Navigation
  const activePhoto = lightboxIndex !== null ? photos[lightboxIndex] : null;

  const handlePrevPhoto = (e) => {
    e?.stopPropagation();
    if (lightboxIndex > 0) setLightboxIndex(lightboxIndex - 1);
  };

  const handleNextPhoto = (e) => {
    e?.stopPropagation();
    if (lightboxIndex < photos.length - 1) setLightboxIndex(lightboxIndex + 1);
  };

  // Keyboard navigation for lightbox
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (lightboxIndex === null) return;
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowLeft') handlePrevPhoto();
      if (e.key === 'ArrowRight') handleNextPhoto();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxIndex, photos]);

  return (
    <div className="flex flex-col min-h-screen" style={{ background: 'var(--bg)' }}>
      {/* Top Header */}
      <PageHeader title="Google Photos">
        <div className="flex items-center gap-2 flex-wrap">
          {/* Google Sync Status Badge */}
          {isAuthenticatedGoogle && (
            <div
              className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium mr-1"
              style={{ borderColor: 'var(--border)', color: 'var(--text-muted)', background: 'var(--surface)' }}
            >
              <CheckCircle2 size={13} className="text-emerald-500" />
              <span>Google Photos Synced</span>
            </div>
          )}

          {/* Sync / Refresh Button */}
          <button
            onClick={() => tabMode === 'photos' ? fetchPhotos(activeCategory, '', selectedAlbum?.id) : fetchAlbums()}
            disabled={loading || albumsLoading}
            className="p-2 rounded-lg border hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer disabled:opacity-50"
            style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}
            title="Refresh Google Photos"
          >
            <RefreshCw size={15} className={loading || albumsLoading ? 'animate-spin' : ''} />
          </button>

          {/* View Mode Switcher */}
          <div className="flex items-center gap-0.5 border rounded-lg p-0.5" style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}>
            <button
              onClick={() => { setTabMode('photos'); setSelectedAlbum(null); }}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md flex items-center gap-1.5 transition-colors cursor-pointer ${
                tabMode === 'photos' ? 'shadow-2xs' : 'hover:bg-black/5 dark:hover:bg-white/10'
              }`}
              style={
                tabMode === 'photos'
                  ? { background: 'var(--text)', color: 'var(--bg)' }
                  : { color: 'var(--text-muted)' }
              }
            >
              <ImageIcon size={13} />
              <span>Photos</span>
            </button>

            <button
              onClick={() => { setTabMode('albums'); }}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md flex items-center gap-1.5 transition-colors cursor-pointer ${
                tabMode === 'albums' ? 'shadow-2xs' : 'hover:bg-black/5 dark:hover:bg-white/10'
              }`}
              style={
                tabMode === 'albums'
                  ? { background: 'var(--text)', color: 'var(--bg)' }
                  : { color: 'var(--text-muted)' }
              }
            >
              <FolderHeart size={13} />
              <span>Albums</span>
            </button>
          </div>
        </div>
      </PageHeader>

      <div className="px-3 lg:px-6 py-4 flex-1 flex flex-col space-y-4">
        {/* Connect Google Photos Banner (if not logged in) */}
        {!isAuthenticatedGoogle && (
          <div
            className="p-4 rounded-2xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-2xs"
            style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400">
                <Sparkles size={20} />
              </div>
              <div>
                <h3 className="font-bold text-sm" style={{ color: 'var(--text)' }}>
                  Connect Google Photos
                </h3>
                <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                  Sign in with Google to explore your Google Photos library, albums, and categories in high definition.
                </p>
              </div>
            </div>
            <button
              onClick={() => signIn('google')}
              className="px-4 py-2 text-xs font-bold rounded-lg shadow-xs transition-all hover:opacity-90 flex items-center gap-2 cursor-pointer shrink-0"
              style={{ background: 'var(--text)', color: 'var(--bg)' }}
            >
              <span>Connect Google</span>
              <ExternalLink size={12} />
            </button>
          </div>
        )}

        {/* Insufficient Scope / Re-auth Banner */}
        {reauthNeeded && (
          <div className="p-5 rounded-2xl border border-amber-500/30 bg-amber-500/10 flex flex-col gap-3 text-xs text-amber-800 dark:text-amber-200">
            <div className="flex items-start gap-3">
              <AlertCircle size={20} className="shrink-0 text-amber-500 mt-0.5" />
              <div className="space-y-1.5 flex-1">
                <div className="font-bold text-sm text-amber-900 dark:text-amber-100">
                  Google Photos Permission Required
                </div>
                <p className="leading-relaxed">
                  When Google prompts for permissions, make sure to <strong>check the box next to &quot;See and download your Google Photos library&quot;</strong> so Google includes the photos scope in your access token.
                </p>
                {reauthDetail && (
                  <div className="p-2.5 rounded-lg bg-black/10 dark:bg-black/30 font-mono text-[11px] break-all space-y-1">
                    <div><strong>Google Error:</strong> {reauthDetail}</div>
                    {activeTokenScopes && (
                      <div className="text-[10px] opacity-75 pt-1 border-t border-black/10 dark:border-white/10">
                        <strong>Current Token Scopes:</strong> {activeTokenScopes}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 pt-1 flex-wrap">
              <button
                onClick={() => signIn('google', { callbackUrl: window.location.href })}
                className="px-4 py-2 rounded-lg text-xs font-bold bg-amber-500 text-white hover:opacity-90 transition-opacity cursor-pointer shadow-xs flex items-center gap-1.5"
              >
                <CheckSquare size={13} />
                <span>Re-authenticate & Check Photos Box</span>
              </button>
              <button
                onClick={() => signOut({ callbackUrl: '/login' })}
                className="px-4 py-2 rounded-lg text-xs font-semibold border border-amber-500/40 hover:bg-amber-500/10 transition-colors cursor-pointer"
              >
                Sign Out & Log In Fresh
              </button>
            </div>
          </div>
        )}

        {/* Breadcrumb if inside an Album */}
        {selectedAlbum && (
          <div className="flex items-center gap-2 text-xs font-medium" style={{ color: 'var(--text)' }}>
            <button
              onClick={() => { setSelectedAlbum(null); setTabMode('albums'); }}
              className="flex items-center gap-1 opacity-70 hover:opacity-100 cursor-pointer"
            >
              <ArrowLeft size={14} />
              <span>Albums</span>
            </button>
            <span className="opacity-40">/</span>
            <span className="font-bold">{selectedAlbum.title}</span>
          </div>
        )}

        {/* Category Filter Chips */}
        {tabMode === 'photos' && !selectedAlbum && (
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {CATEGORIES.map(cat => (
              <button
                key={cat.key}
                onClick={() => { setActiveCategory(cat.key); }}
                className={`px-3 py-1.5 text-xs font-medium rounded-xl transition-all cursor-pointer shrink-0 ${
                  activeCategory === cat.key ? 'shadow-2xs font-semibold' : 'border opacity-70 hover:opacity-100'
                }`}
                style={
                  activeCategory === cat.key
                    ? { background: 'var(--text)', color: 'var(--bg)' }
                    : { background: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--text)' }
                }
              >
                {cat.label}
              </button>
            ))}
          </div>
        )}

        {/* Main Gallery or Albums Grid */}
        {tabMode === 'photos' ? (
          /* Photos Gallery */
          loading ? (
            <div className="py-24 flex flex-col items-center justify-center space-y-3" style={{ color: 'var(--text-muted)' }}>
              <Loader2 size={28} className="animate-spin text-blue-500" />
              <p className="text-xs">Loading Google Photos...</p>
            </div>
          ) : photos.length > 0 ? (
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4">
                {photos.map((photo, index) => (
                  <div
                    key={photo.id || index}
                    onClick={() => setLightboxIndex(index)}
                    className="group relative aspect-square rounded-2xl overflow-hidden border shadow-2xs cursor-pointer hover:shadow-md transition-all"
                    style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)' }}
                  >
                    <img
                      src={photo.url}
                      alt={photo.filename || 'Photo'}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      loading="lazy"
                    />

                    {/* Gradient Overlay & Info */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-2.5 text-white">
                      <p className="text-xs font-semibold truncate drop-shadow-sm">{photo.filename}</p>
                      {photo.createdAt && (
                        <p className="text-[10px] opacity-80 drop-shadow-sm">
                          {new Date(photo.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Load More Button */}
              {nextPageToken && (
                <div className="flex justify-center pt-4">
                  <button
                    onClick={() => fetchPhotos(activeCategory, nextPageToken, selectedAlbum?.id)}
                    disabled={loadingMore}
                    className="px-6 py-2.5 text-xs font-bold rounded-xl border shadow-xs hover:bg-black/5 dark:hover:bg-white/10 transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-50"
                    style={{ borderColor: 'var(--border)', color: 'var(--text)' }}
                  >
                    {loadingMore ? <Loader2 size={14} className="animate-spin" /> : <Layers size={14} />}
                    <span>{loadingMore ? 'Loading more...' : 'Load More Photos'}</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="py-24 text-center space-y-3" style={{ color: 'var(--text-muted)' }}>
              <ImageIcon size={36} className="mx-auto opacity-30" />
              <p className="text-sm">No photos found in this category</p>
            </div>
          )
        ) : (
          /* Albums Grid */
          albumsLoading ? (
            <div className="py-24 flex flex-col items-center justify-center space-y-3" style={{ color: 'var(--text-muted)' }}>
              <Loader2 size={28} className="animate-spin text-purple-500" />
              <p className="text-xs">Loading Google Photos Albums...</p>
            </div>
          ) : albums.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {albums.map((album) => (
                <div
                  key={album.id}
                  onClick={() => {
                    setSelectedAlbum(album);
                    setTabMode('photos');
                  }}
                  className="group rounded-2xl border overflow-hidden shadow-2xs hover:shadow-md transition-all cursor-pointer flex flex-col"
                  style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
                >
                  <div className="aspect-square w-full relative overflow-hidden" style={{ background: 'var(--surface-muted)' }}>
                    {album.coverPhotoUrl ? (
                      <img
                        src={album.coverPhotoUrl}
                        alt={album.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center" style={{ color: 'var(--text-muted)' }}>
                        <FolderHeart size={32} className="opacity-40" />
                      </div>
                    )}
                  </div>
                  <div className="p-3">
                    <h4 className="font-bold text-xs truncate" style={{ color: 'var(--text)' }}>
                      {album.title}
                    </h4>
                    <p className="text-[11px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
                      {album.mediaItemsCount} items
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-24 text-center space-y-3" style={{ color: 'var(--text-muted)' }}>
              <FolderHeart size={36} className="mx-auto opacity-30" />
              <p className="text-sm">No albums found in your Google Photos library</p>
            </div>
          )
        )}
      </div>

      {/* Lightbox Modal */}
      {activePhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4"
          onClick={() => setLightboxIndex(null)}
        >
          {/* Topbar in Lightbox */}
          <div
            className="absolute top-0 inset-x-0 p-4 flex items-center justify-between text-white bg-gradient-to-b from-black/80 to-transparent z-10"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold">{lightboxIndex + 1} / {photos.length}</span>
              <span className="text-xs opacity-70 truncate max-w-xs">{activePhoto.filename}</span>
            </div>

            <div className="flex items-center gap-3">
              {activePhoto.downloadUrl && (
                <a
                  href={activePhoto.downloadUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-full hover:bg-white/10 transition-colors"
                  title="Download full photo"
                >
                  <Download size={18} />
                </a>
              )}

              {activePhoto.productUrl && (
                <a
                  href={activePhoto.productUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-full hover:bg-white/10 transition-colors"
                  title="Open in Google Photos"
                >
                  <ExternalLink size={18} />
                </a>
              )}

              <button
                onClick={() => setLightboxIndex(null)}
                className="p-2 rounded-full hover:bg-white/10 transition-colors cursor-pointer"
                title="Close (Esc)"
              >
                <X size={20} />
              </button>
            </div>
          </div>

          {/* Left Arrow */}
          {lightboxIndex > 0 && (
            <button
              onClick={handlePrevPhoto}
              className="absolute left-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-black/50 text-white hover:bg-black/80 transition-colors cursor-pointer z-10"
              title="Previous photo"
            >
              <ChevronLeft size={24} />
            </button>
          )}

          {/* Center High-Definition Image */}
          <div className="max-w-5xl max-h-[82vh] flex items-center justify-center relative" onClick={e => e.stopPropagation()}>
            <img
              src={activePhoto.fullUrl || activePhoto.url}
              alt={activePhoto.filename || 'Photo Preview'}
              className="max-w-full max-h-[82vh] object-contain rounded-xl shadow-2xl"
            />
          </div>

          {/* Right Arrow */}
          {lightboxIndex < photos.length - 1 && (
            <button
              onClick={handleNextPhoto}
              className="absolute right-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-black/50 text-white hover:bg-black/80 transition-colors cursor-pointer z-10"
              title="Next photo"
            >
              <ChevronRight size={24} />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
