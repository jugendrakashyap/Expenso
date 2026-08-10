import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]/route';

export async function GET(req) {
  const session = await getServerSession(authOptions);

  if (!session?.accessToken) {
    return Response.json({
      error: 'UNAUTHENTICATED',
      message: 'Sign in with Google to access Google Photos',
      photos: [],
    }, { status: 401 });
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
    let allMediaItems = [];
    let currentNextToken = pageToken;
    let iterations = 0;
    let finalNextPageToken = null;

    // 1. Filter by category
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

      const res = await fetch('https://photoslibrary.googleapis.com/v1/mediaItems:search', {
        method: 'POST',
        headers,
        body: JSON.stringify(searchBody),
      });

      if (!res.ok) {
        const errText = await res.text();
        return Response.json({ error: 'GOOGLE_PHOTOS_ERROR', status: res.status, detail: errText, photos: [] });
      }

      const data = await res.json();
      allMediaItems = data.mediaItems || [];
      finalNextPageToken = data.nextPageToken || null;
    } else if (albumId) {
      // 2. Filter by album ID
      const searchBody = {
        pageSize: 100,
        albumId,
      };
      if (pageToken) searchBody.pageToken = pageToken;

      const res = await fetch('https://photoslibrary.googleapis.com/v1/mediaItems:search', {
        method: 'POST',
        headers,
        body: JSON.stringify(searchBody),
      });

      if (!res.ok) {
        const errText = await res.text();
        return Response.json({ error: 'GOOGLE_PHOTOS_ERROR', status: res.status, detail: errText, photos: [] });
      }

      const data = await res.json();
      allMediaItems = data.mediaItems || [];
      finalNextPageToken = data.nextPageToken || null;
    } else {
      // 3. Fetch from Google Photos mediaItems directly (auto-paginate through empty pages until items found)
      while (iterations < 15) {
        iterations++;
        const url = new URL('https://photoslibrary.googleapis.com/v1/mediaItems');
        url.searchParams.set('pageSize', '100');
        if (currentNextToken) url.searchParams.set('pageToken', currentNextToken);

        const res = await fetch(url.toString(), { headers });
        if (!res.ok) {
          if (allMediaItems.length > 0) break;
          const errText = await res.text();
          console.error('[Google Photos API Error]:', res.status, errText);
          return Response.json({ error: 'GOOGLE_PHOTOS_ERROR', status: res.status, detail: errText, photos: [] });
        }

        const data = await res.json();
        const items = data.mediaItems || [];
        allMediaItems.push(...items);
        finalNextPageToken = data.nextPageToken || null;

        // If we found photos OR reached the end of the Google Photos library, stop looping
        if (allMediaItems.length >= 25 || !finalNextPageToken) {
          break;
        }
        currentNextToken = finalNextPageToken;
      }
    }

    const photos = allMediaItems.map(item => ({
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
      nextPageToken: finalNextPageToken,
      source: 'google_photos',
    });

  } catch (err) {
    console.error('Error fetching Google Photos:', err);
    return Response.json({ error: err.message, photos: [] }, { status: 500 });
  }
}
