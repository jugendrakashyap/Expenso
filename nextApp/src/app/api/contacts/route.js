import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]/route';
import { cookies } from 'next/headers';

const FIELDS = [
    'names', 'emailAddresses', 'phoneNumbers', 'photos',
    'addresses', 'birthdays', 'organizations', 'biographies',
    'urls', 'relations', 'nicknames'
].join(',');

const mapGooglePerson = (person) => ({
    _id: person.resourceName,
    name: person.names?.[0]?.displayName || 'No Name',
    firstName: person.names?.[0]?.givenName || '',
    lastName: person.names?.[0]?.familyName || '',
    phoneNumbers: (person.phoneNumbers || []).map(p => ({
        number: p.value,
        label: p.formattedType || '',
        isPrimary: p.metadata?.primary || false,
    })),
    photo: person.photos?.[0]?.url || null,
    emails: (person.emailAddresses || []).map(e => ({
        email: e.value,
        label: e.formattedType || '',
        isPrimary: e.metadata?.primary || false,
    })),
    addresses: (person.addresses || []).map(a => ({
        formatted: a.formattedValue,
        label: a.formattedType || '',
    })),
    birthday: person.birthdays?.[0]
        ? `${person.birthdays[0].date?.day || ''}/${person.birthdays[0].date?.month || ''}/${person.birthdays[0].date?.year || ''}`
        : null,
    organization: person.organizations?.[0]?.name || null,
    jobTitle: person.organizations?.[0]?.title || null,
    bio: person.biographies?.[0]?.value || null,
    websites: (person.urls || []).map(u => ({ url: u.value, label: u.formattedType || '' })),
    nickname: person.nicknames?.[0]?.value || null,
    relations: (person.relations || []).map(r => ({ name: r.person, label: r.formattedType || '' })),
    lookupKey: person.resourceName || null,
    source: 'google',
});

async function fetchAllGoogleContacts(accessToken) {
    let allContacts = [];
    let pageToken = null;

    do {
        const url = new URL('https://people.googleapis.com/v1/people/me/connections');
        url.searchParams.set('personFields', FIELDS);
        url.searchParams.set('pageSize', '1000');
        if (pageToken) url.searchParams.set('pageToken', pageToken);

        const res = await fetch(url.toString(), {
            headers: { Authorization: `Bearer ${accessToken}` },
        });

        if (!res.ok) {
            const errText = await res.text();
            throw new Error(`Google API error ${res.status}: ${errText}`);
        }

        const data = await res.json();
        const contacts = (data.connections || []).map(mapGooglePerson);
        allContacts = allContacts.concat(contacts);
        pageToken = data.nextPageToken || null;
    } while (pageToken);

    return allContacts;
}

export async function GET(req) {
    const session = await getServerSession(authOptions);
    const cookieStore = await cookies();
    const credentialToken = cookieStore.get('token')?.value || req.headers.get('x-token');
    const appToken = session?.appToken || credentialToken;

    if (!appToken && !session) {
        return Response.json({ error: 'Not authenticated' }, { status: 401 });
    }

    // ── Google user: always fetch live from Google People API ─────────────────
    if (session?.accessToken) {
        try {
            const contacts = await fetchAllGoogleContacts(session.accessToken);
            return Response.json(contacts);
        } catch (err) {
            // If the access token is expired / missing contacts scope → tell client to re-auth
            if (err.message.includes('401') || err.message.includes('403')) {
                return Response.json({ error: 'REAUTH_REQUIRED', detail: err.message }, { status: 401 });
            }
            return Response.json({ error: err.message }, { status: 500 });
        }
    }

    // ── Credential (email/password) user: fall back to DB contacts ─────────────
    const apiUrl = process.env.API_URL || process.env.NEXT_PUBLIC_API_URL;
    try {
        const res = await fetch(`${apiUrl}/contacts`, {
            headers: { Authorization: `Bearer ${appToken}` },
        });
        if (!res.ok) {
            const err = await res.json();
            return Response.json({ error: err.message || 'Server error' }, { status: res.status });
        }
        const contacts = await res.json();
        return Response.json(contacts);
    } catch {
        return Response.json({ error: 'Failed to fetch contacts' }, { status: 500 });
    }
}
