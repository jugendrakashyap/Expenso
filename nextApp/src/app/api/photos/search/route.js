import { getServerSession } from 'next-auth';
import { authOptions } from '../../auth/[...nextauth]/route';

export async function GET(req) {
  const session = await getServerSession(authOptions);
  if (!session?.accessToken) return Response.json({ error: 'Not authenticated' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const name = searchParams.get('name') || '';

  const headers = {
    Authorization: `Bearer ${session.accessToken}`,
    'Content-Type': 'application/json',
  };

  try {
    // Step 1: list all contact groups (people) from Google Photos
    const peopleRes = await fetch(
      'https://photoslibrary.googleapis.com/v1/albums?pageSize=50&excludeNonAppCreatedData=false',
      { headers }
    );

    if (!peopleRes.ok) {
      const err = await peopleRes.json();
      console.log('Albums API error:', JSON.stringify(err, null, 2));
      if (peopleRes.status === 401 || peopleRes.status === 403) {
        return Response.json({ error: 'REAUTH_REQUIRED' }, { status: 403 });
      }
      return Response.json({ error: err.error?.message || 'Photos API error' }, { status: peopleRes.status });
    }

    const albumsData = await peopleRes.json();
    console.log('Albums API response:', JSON.stringify(albumsData, null, 2));

    // Step 2: search using contentFilter PEOPLE + featureFilter
    // Google Photos API doesn't expose named people directly via REST,
    // so we search for photos containing people and filter by the contact name
    // using the person's name as a search term in mediaItems:search
    const searchRes = await fetch(
      'https://photoslibrary.googleapis.com/v1/mediaItems:search',
      {
        method: 'POST',
        headers,
        body: JSON.stringify({
          pageSize: 50,
          filters: {
            contentFilter: {
              includedContentCategories: ['PEOPLE'],
            },
          },
        }),
      }
    );

    if (!searchRes.ok) {
      const err = await searchRes.json();
      console.log('Search API error:', JSON.stringify(err, null, 2));
      if (searchRes.status === 401 || searchRes.status === 403) {
        return Response.json({ error: 'REAUTH_REQUIRED' }, { status: 403 });
      }
      return Response.json({ error: err.error?.message || 'Photos API error' }, { status: searchRes.status });
    }

    const data = await searchRes.json();
    console.log('Google Photos API response:', JSON.stringify(data, null, 2));
    const photos = (data.mediaItems || []).map(item => ({
      id: item.id,
      url: `${item.baseUrl}=w400-h400`,
      fullUrl: `${item.baseUrl}=w1600-h1600`,
      filename: item.filename,
      createdAt: item.mediaMetadata?.creationTime,
    }));

    return Response.json({ photos, note: 'Showing people photos. Google Photos API does not expose named face groups via REST — use the app to browse by person.' });
  } catch (err) {
    return Response.json({ error: 'Failed to fetch photos' }, { status: 500 });
  }
}
