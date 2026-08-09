import { getServerSession } from 'next-auth';
import { authOptions } from '../../auth/[...nextauth]/route';

export async function GET(req) {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken) {
    return Response.json({ error: 'UNAUTHENTICATED' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const pageToken = searchParams.get('pageToken') || '';

  try {
    const res = await fetch(
      `https://photoslibrary.googleapis.com/v1/albums?pageSize=50${pageToken ? `&pageToken=${encodeURIComponent(pageToken)}` : ''}`,
      { headers: { Authorization: `Bearer ${session.accessToken}` } }
    );

    if (!res.ok) {
      const err = await res.json();
      if (res.status === 401 || res.status === 403) {
        return Response.json({ error: 'REAUTH_REQUIRED' }, { status: 401 });
      }
      return Response.json({ error: err.error?.message || 'Failed to fetch albums' }, { status: res.status });
    }

    const data = await res.json();
    const albums = (data.albums || []).map(a => ({
      id: a.id,
      title: a.title || 'Untitled Album',
      productUrl: a.productUrl,
      coverPhotoUrl: a.coverPhotoBaseUrl ? `${a.coverPhotoBaseUrl}=w400-h400` : null,
      mediaItemsCount: a.mediaItemsCount ? Number(a.mediaItemsCount) : 0,
    }));

    return Response.json({ albums, nextPageToken: data.nextPageToken || null });
  } catch (err) {
    console.error('Error fetching albums:', err);
    return Response.json({ error: err.message }, { status: 500 });
  }
}
