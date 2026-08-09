'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import PageHeader from '@/components/PageHeader';
import { SAMPLE_LOCAL_PHOTOS } from './constants';
import PhotosHeader from './components/PhotosHeader';
import CategoryFilters from './components/CategoryFilters';
import PhotosGrid from './components/PhotosGrid';
import AlbumsGrid from './components/AlbumsGrid';
import LightboxModal from './modals/LightboxModal';

export default function PhotosPage() {
  const { data: session } = useSession();
  const isAuthenticatedGoogle = Boolean(session?.accessToken);

  const [activeTab, setActiveTab] = useState('photos');
  const [activeCategory, setActiveCategory] = useState('ALL');
  const [photos, setPhotos] = useState([]);
  const [nextPageToken, setNextPageToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  // Albums state
  const [albums, setAlbums] = useState([]);
  const [selectedAlbum, setSelectedAlbum] = useState(null);
  const [albumsLoading, setAlbumsLoading] = useState(false);

  // Lightbox
  const [lightboxIndex, setLightboxIndex] = useState(null);

  // Fetch Photos
  const fetchPhotos = useCallback(async (cat = activeCategory, token = '', albumId = selectedAlbum?.id) => {
    if (!session?.accessToken) {
      if (cat === 'ALL') setPhotos(SAMPLE_LOCAL_PHOTOS);
      else setPhotos(SAMPLE_LOCAL_PHOTOS.filter(p => p.category === cat));
      setLoading(false);
      return;
    }

    const isNextPage = Boolean(token && typeof token === 'string' && token.trim());
    if (!isNextPage) setLoading(true);
    else setLoadingMore(true);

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
