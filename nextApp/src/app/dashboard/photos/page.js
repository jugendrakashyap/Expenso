'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSession, signIn, signOut } from 'next-auth/react';
import PageHeader from '@/components/PageHeader';
import { SAMPLE_LOCAL_PHOTOS } from './constants';
import PhotosHeader from './components/PhotosHeader';
import CategoryFilters from './components/CategoryFilters';
import PhotosGrid from './components/PhotosGrid';
import AlbumsGrid from './components/AlbumsGrid';
import LightboxModal from './modals/LightboxModal';
import { AlertCircle, CheckSquare, Terminal } from 'lucide-react';

export default function PhotosPage() {
  const { data: session } = useSession();
  const isAuthenticatedGoogle = Boolean(session?.accessToken);

  const [activeTab, setActiveTab] = useState('photos');
  const [activeCategory, setActiveCategory] = useState('ALL');
  const [photos, setPhotos] = useState([]);
  const [nextPageToken, setNextPageToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  // Diagnostics & Debug State
  const [apiError, setApiError] = useState(null);
  const [debugInfo, setDebugInfo] = useState(null);

  // Albums state
  const [albums, setAlbums] = useState([]);
  const [selectedAlbum, setSelectedAlbum] = useState(null);
  const [albumsLoading, setAlbumsLoading] = useState(false);

  // Lightbox
  const [lightboxIndex, setLightboxIndex] = useState(null);

  // Fetch Photos
  const fetchPhotos = useCallback(async (cat = activeCategory, token = '', albumId = selectedAlbum?.id) => {
    if (!session?.accessToken) {
      console.log('[Photos Client] No session.accessToken found. Displaying sample preview.');
      if (cat === 'ALL') setPhotos(SAMPLE_LOCAL_PHOTOS);
      else setPhotos(SAMPLE_LOCAL_PHOTOS.filter(p => p.category === cat));
      setLoading(false);
      return;
    }

    const isNextPage = Boolean(token && typeof token === 'string' && token.trim());
    if (!isNextPage) setLoading(true);
    else setLoadingMore(true);
    setApiError(null);

    try {
      const params = new URLSearchParams();
      if (isNextPage) params.set('pageToken', token.trim());
      if (cat && cat !== 'ALL') params.set('category', cat);
      if (albumId) params.set('albumId', albumId);

      console.log(`[Photos Client] Fetching /api/photos?${params.toString()}...`);
      const res = await fetch(`/api/photos?${params.toString()}`);
      const data = await res.json();

      console.log('[Photos Client] Received API response:', data);
      setDebugInfo(data.debug || null);

      if (data.error) {
        console.error('[Photos Client] Google Photos Error:', data.error, data.detail);
        setApiError(data);
      }

      if (data.photos !== undefined) {
        if (isNextPage) {
          setPhotos(prev => [...prev, ...(data.photos || [])]);
        } else {
          setPhotos(data.photos || []);
        }
        setNextPageToken(data.nextPageToken || null);
      }
    } catch (err) {
      console.error('[Photos Client] Fetch photos exception:', err);
      setApiError({ error: 'CLIENT_FETCH_FAILED', detail: err.message });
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
      console.log('[Photos Client] Fetching /api/photos/albums...');
      const res = await fetch('/api/photos/albums');
      const data = await res.json();
      console.log('[Photos Client] Received Albums response:', data);
      if (res.ok) setAlbums(data.albums || []);
    } catch (e) {
      console.error('[Photos Client] Fetch albums error:', e);
    } finally {
      setAlbumsLoading(false);
    }
  }, [session?.accessToken]);

  useEffect(() => {
    fetchPhotos(activeCategory, '', selectedAlbum?.id);
  }, [fetchPhotos, activeCategory, selectedAlbum]);

  useEffect(() => {
    if (activeTab === 'albums' && albums.length === 0) {
      fetchAlbums();
    }
  }, [activeTab, albums.length, fetchAlbums]);

  const handleSelectAlbum = (album) => {
    setSelectedAlbum(album);
    setActiveTab('photos');
  };

  const handleClearAlbum = () => {
    setSelectedAlbum(null);
  };

  return (
    <div className="flex flex-col min-h-screen" style={{ background: 'var(--bg)' }}>
      <PageHeader title="Photos">
        <PhotosHeader
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          onRefresh={() => fetchPhotos(activeCategory, '', selectedAlbum?.id)}
          loading={loading}
          isAuthenticatedGoogle={isAuthenticatedGoogle}
        />
      </PageHeader>

      <div className="px-3 lg:px-6 py-4 flex-1 flex flex-col space-y-5 max-w-7xl mx-auto w-full">
        {/* Diagnostic Debug Banner if Google returns an error */}
        {apiError && (
          <div className="p-4 rounded-2xl border border-amber-500/30 bg-amber-500/10 flex flex-col gap-3 text-xs text-amber-900 dark:text-amber-100">
            <div className="flex items-start gap-3">
              <AlertCircle size={18} className="shrink-0 text-amber-500 mt-0.5" />
              <div className="space-y-1.5 flex-1">
                <div className="font-bold text-sm">
                  Google Photos API Diagnostic Information
                </div>
                <p className="leading-relaxed">
                  <strong>Google Response:</strong> {apiError.detail || apiError.error}
                </p>
                {debugInfo && (
                  <div className="p-2.5 rounded-xl bg-black/10 dark:bg-black/30 font-mono text-[11px] space-y-1 break-all">
                    <div className="flex items-center gap-1.5 font-bold opacity-80">
                      <Terminal size={13} />
                      <span>Debug Details</span>
                    </div>
                    <div><strong>Endpoint:</strong> {debugInfo.endpoint}</div>
                    <div><strong>HTTP Status:</strong> {debugInfo.status}</div>
                    {debugInfo.tokenScope && (
                      <div><strong>Active Token Scopes:</strong> {debugInfo.tokenScope}</div>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 pt-1 flex-wrap">
              <button
                onClick={() => signIn('google', { callbackUrl: window.location.href })}
                className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-amber-500 text-white hover:opacity-90 transition-opacity cursor-pointer shadow-xs flex items-center gap-1.5"
              >
                <CheckSquare size={13} />
                <span>Re-Authenticate with Google</span>
              </button>
              <button
                onClick={() => signOut({ callbackUrl: '/login' })}
                className="px-3.5 py-1.5 rounded-lg text-xs font-semibold border border-amber-500/40 hover:bg-amber-500/10 transition-colors cursor-pointer"
              >
                Sign Out Fresh
              </button>
            </div>
          </div>
        )}

        {activeTab === 'photos' && (
          <>
            <CategoryFilters
              activeCategory={activeCategory}
              onSelectCategory={(cat) => { setActiveCategory(cat); setSelectedAlbum(null); }}
              selectedAlbum={selectedAlbum}
              onClearAlbum={handleClearAlbum}
            />

            <PhotosGrid
              photos={photos}
              loading={loading}
              loadingMore={loadingMore}
              nextPageToken={nextPageToken}
              onLoadMore={() => fetchPhotos(activeCategory, nextPageToken, selectedAlbum?.id)}
              onOpenLightbox={setLightboxIndex}
            />
          </>
        )}

        {activeTab === 'albums' && (
          <AlbumsGrid
            albums={albums}
            loading={albumsLoading}
            onSelectAlbum={handleSelectAlbum}
          />
        )}
      </div>

      {/* Lightbox Modal */}
      {lightboxIndex !== null && photos[lightboxIndex] && (
        <LightboxModal
          photo={photos[lightboxIndex]}
          hasPrev={lightboxIndex > 0}
          hasNext={lightboxIndex < photos.length - 1}
          onPrev={() => setLightboxIndex(i => i - 1)}
          onNext={() => setLightboxIndex(i => i + 1)}
          onClose={() => setLightboxIndex(null)}
        />
      )}
    </div>
  );
}
