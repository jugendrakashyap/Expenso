import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]/route';

export async function GET(req) {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken) return Response.json({ error: 'Not authenticated' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const pageToken = searchParams.get('pageToken') || '';

  try {
    const res = await fetch(
      `https://photoslibrary.googleapis.com/v1/mediaItems?pageSize=100${pageToken ? `&pageToken=${pageToken}` : ''}`,
      { headers: { Authorization: `Bearer ${session.accessToken}` } }
    );

    if (!res.ok) {
      const err = await res.json();
      return Response.json({ error: err.error?.message || 'Google Photos API error' }, { status: res.status });
    }

    const data = await res.json();
    return Response.json({
      photos: (data.mediaItems || []).map(item => ({
        id: item.id,
        url: item.baseUrl,          // append =w800-h800 for sizing
        filename: item.filename,
        createdAt: item.mediaMetadata?.creationTime,
        width: item.mediaMetadata?.width,
        height: item.mediaMetadata?.height,
      })),
      nextPageToken: data.nextPageToken || null,
    });
  } catch (err) {
    return Response.json({ error: 'Failed to fetch photos' }, { status: 500 });
  }
}
