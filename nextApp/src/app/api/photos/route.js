import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]/route';

export async function GET(req) {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken) {
    return Response.json({ error: 'UNAUTHENTICATED', message: 'Sign in with Google to access Google Photos' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const rawPageToken = searchParams.get('pageToken');
  const pageToken = (rawPageToken && rawPageToken.trim() && rawPageToken !== 'null' && rawPageToken !== 'undefined') ? rawPageToken.trim() : null;
  const category = searchParams.get('category') || '';
  const albumId = searchParams.get('albumId') || '';

  const headers = {
    Authorization: `Bearer ${session.accessToken}`,
    'Content-Type': 'application/json',
  };

  try {
    let res;

    // 1. If filtering by category or album in Google Photos
    if (category && category !== 'ALL') {
      const searchBody = {
        pageSize: 100,
        filters: {
          contentFilter: {
            includedContentCategories: [category.toUpperCase()],
          },
        },
      };
      if (pageToken) searchBody.pageToken = pageToken;

      res = await fetch('https://photoslibrary.googleapis.com/v1/mediaItems:search', {
        method: 'POST',
        headers,
        body: JSON.stringify(searchBody),
      });
    } else if (albumId) {
      const searchBody = {
        pageSize: 100,
        albumId,
      };
      if (pageToken) searchBody.pageToken = pageToken;

      res = await fetch('https://photoslibrary.googleapis.com/v1/mediaItems:search', {
        method: 'POST',
        headers,
        body: JSON.stringify(searchBody),
      });
    } else {
      // 2. Fetch directly from Google Photos mediaItems
      const url = new URL('https://photoslibrary.googleapis.com/v1/mediaItems');
      url.searchParams.set('pageSize', '100');
      if (pageToken) url.searchParams.set('pageToken', pageToken);

      res = await fetch(url.toString(), { headers });
    }

    // 3. If direct mediaItems fails, try querying photos through user's Google Photos Albums
    if (!res.ok && (res.status === 401 || res.status === 403)) {
      console.log('Google Photos mediaItems list restricted. Attempting Google Photos albums query...');
      try {
        const albumsRes = await fetch('https://photoslibrary.googleapis.com/v1/albums?pageSize=20', { headers });
        if (albumsRes.ok) {
          const albumsData = await albumsRes.json();
          const albums = albumsData.albums || [];
          let allPhotos = [];

          for (const alb of albums.slice(0, 10)) {
            const albPhotosRes = await fetch('https://photoslibrary.googleapis.com/v1/mediaItems:search', {
              method: 'POST',
              headers,
              body: JSON.stringify({ pageSize: 50, albumId: alb.id }),
            });
            if (albPhotosRes.ok) {
              const albData = await albPhotosRes.json();
              allPhotos.push(...(albData.mediaItems || []));
            }
          }

          if (allPhotos.length > 0) {
            const photos = allPhotos.map(item => ({
              id: item.id,
              url: `${item.baseUrl}=w600-h600`,
              fullUrl: `${item.baseUrl}=w2048-h2048`,
              downloadUrl: `${item.baseUrl}=d`,
              filename: item.filename,
              mimeType: item.mimeType,
              createdAt: item.mediaMetadata?.creationTime,
              width: item.mediaMetadata?.width,
              height: item.mediaMetadata?.height,
              productUrl: item.productUrl,
            }));
            return Response.json({ photos, nextPageToken: null, source: 'google_photos_albums' });
          }
        }
      } catch (albumErr) {
        console.error('Google Photos album query error:', albumErr);
      }
    }

    if (!res.ok) {
      const errText = await res.text();
      let errObj = {};
      try { errObj = JSON.parse(errText); } catch (e) {}
      console.error('Google Photos API Error:', res.status, errText);

      return Response.json({
        error: res.status === 401 || res.status === 403 ? 'REAUTH_REQUIRED' : 'API_ERROR',
        status: res.status,
        detail: errObj.error?.message || errText,
        photos: [],
      }, { status: res.status });
    }

    const data = await res.json();
    const photos = (data.mediaItems || []).map(item => ({
      id: item.id,
      url: `${item.baseUrl}=w600-h600`,
      fullUrl: `${item.baseUrl}=w2048-h2048`,
      downloadUrl: `${item.baseUrl}=d`,
      filename: item.filename,
      mimeType: item.mimeType,
      createdAt: item.mediaMetadata?.creationTime,
      width: item.mediaMetadata?.width,
      height: item.mediaMetadata?.height,
      productUrl: item.productUrl,
    }));

    return Response.json({
      photos,
      nextPageToken: data.nextPageToken || null,
      source: 'google_photos',
    });
  } catch (err) {
    console.error('Error fetching Google Photos:', err);
    return Response.json({ error: err.message, photos: [] }, { status: 500 });
  }
}
