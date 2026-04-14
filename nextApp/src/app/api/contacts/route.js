import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]/route';
import { cookies } from 'next/headers';

const mapGooglePerson = (person) => ({
    name: person.names?.[0]?.displayName || 'No Name',
    firstName: person.names?.[0]?.givenName || '',
    lastName: person.names?.[0]?.familyName || '',
    phoneNumbers: (person.phoneNumbers || []).map(p => ({ number: p.value, label: p.formattedType || '', isPrimary: p.metadata?.primary || false })),
    photo: person.photos?.[0]?.url || null,
    emails: (person.emailAddresses || []).map(e => ({ email: e.value, label: e.formattedType || '', isPrimary: e.metadata?.primary || false })),
    addresses: (person.addresses || []).map(a => ({ formatted: a.formattedValue, label: a.formattedType || '' })),
    birthday: person.birthdays?.[0] ? `${person.birthdays[0].date?.day || ''}/${person.birthdays[0].date?.month || ''}/${person.birthdays[0].date?.year || ''}` : null,
    organization: person.organizations?.[0]?.name || null,
    jobTitle: person.organizations?.[0]?.title || null,
    bio: person.biographies?.[0]?.value || null,
    websites: (person.urls || []).map(u => ({ url: u.value, label: u.formattedType || '' })),
    nickname: person.nicknames?.[0]?.value || null,
    relations: (person.relations || []).map(r => ({ name: r.person, label: r.formattedType || '' })),
    lookupKey: person.resourceName || null,
});

export async function GET(req) {
    const session = await getServerSession(authOptions);
    const cookieStore = await cookies();
    const credentialToken = cookieStore.get('token')?.value
        || req.headers.get('x-token');
    const appToken = session?.appToken || credentialToken;

    if (!appToken) {
        return Response.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const apiUrl = process.env.API_URL || process.env.NEXT_PUBLIC_API_URL;

    // Fetch contacts from server (scoped to logged-in user)
    try {
        const res = await fetch(`${apiUrl}/contacts`, {
            headers: { Authorization: `Bearer ${appToken}` },
        });
        if (!res.ok) {
            const err = await res.json();
            return Response.json({ error: err.message || 'Server error' }, { status: res.status });
        }
        const contacts = await res.json();

        // If Google user has no contacts yet, sync from Google People API
        if (contacts.length === 0 && session?.accessToken) {
            const googleRes = await fetch(
                'https://people.googleapis.com/v1/people/me/connections?personFields=names,emailAddresses,phoneNumbers,photos,addresses,birthdays,organizations,biographies,urls,relations,nicknames&pageSize=1000',
                { headers: { Authorization: `Bearer ${session.accessToken}` } }
            );
            if (googleRes.ok) {
                const data = await googleRes.json();
                const googleContacts = (data.connections || []).map(mapGooglePerson);

                // Save to server in background
                for (const c of googleContacts) {
                    await fetch(`${apiUrl}/contact`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${appToken}` },
                        body: JSON.stringify(c),
                    }).catch(() => {});
                }
                return Response.json(googleContacts);
            }
        }

        return Response.json(contacts);
    } catch {
        return Response.json({ error: 'Failed to fetch contacts' }, { status: 500 });
    }
}
