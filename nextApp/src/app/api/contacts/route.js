import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]/route';

export async function GET(req) {
  const session = await getServerSession(authOptions);

  if (!session?.accessToken) {
    return Response.json({ error: 'Not authenticated' }, { status: 401 });
  }

  try {
    const response = await fetch(
      'https://people.googleapis.com/v1/people/me/connections?personFields=names,emailAddresses,phoneNumbers,photos,addresses,birthdays,organizations,biographies,urls,relations,nicknames&pageSize=1000',
      { headers: { Authorization: `Bearer ${session.accessToken}` } }
    );

    if (!response.ok) {
      const err = await response.json();
      return Response.json({ error: err.error?.message || 'Google API error' }, { status: response.status });
    }

    const data = await response.json();

    const contacts = (data.connections || []).map(person => ({
      name: person.names?.[0]?.displayName || 'No Name',
      firstName: person.names?.[0]?.givenName || '',
      lastName: person.names?.[0]?.familyName || '',
      phoneNumbers: (person.phoneNumbers || []).map(p => ({
        number: p.value,
        label: p.formattedType || p.type || '',
        isPrimary: p.metadata?.primary || false,
      })),
      photo: person.photos?.[0]?.url || null,
      emails: (person.emailAddresses || []).map(e => ({
        email: e.value,
        label: e.formattedType || e.type || '',
        isPrimary: e.metadata?.primary || false,
      })),
      addresses: (person.addresses || []).map(a => ({
        formatted: a.formattedValue,
        label: a.formattedType || a.type || '',
      })),
      birthday: person.birthdays?.[0]
        ? `${person.birthdays[0].date?.day || ''}/${person.birthdays[0].date?.month || ''}/${person.birthdays[0].date?.year || ''}`
        : null,
      organization: person.organizations?.[0]?.name || null,
      jobTitle: person.organizations?.[0]?.title || null,
      bio: person.biographies?.[0]?.value || null,
      websites: (person.urls || []).map(u => ({ url: u.value, label: u.formattedType || '' })),
      nickname: person.nicknames?.[0]?.value || null,
      relations: (person.relations || []).map(r => ({ name: r.person, label: r.formattedType || r.type || '' })),
    }));

    return Response.json(contacts);
  } catch (error) {
    return Response.json({ error: 'Failed to fetch contacts' }, { status: 500 });
  }
}
