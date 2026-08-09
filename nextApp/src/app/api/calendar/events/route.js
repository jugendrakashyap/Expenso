import { getServerSession } from 'next-auth';
import { authOptions } from '../../auth/[...nextauth]/route';

export async function GET(req) {
    const session = await getServerSession(authOptions);

    if (!session?.accessToken) {
        return Response.json({ error: 'UNAUTHENTICATED', message: 'Sign in with Google to sync calendar' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const timeMin = searchParams.get('timeMin') || new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString();
    const timeMax = searchParams.get('timeMax') || new Date(new Date().setMonth(new Date().getMonth() + 2)).toISOString();

    try {
        const url = new URL('https://www.googleapis.com/calendar/v3/calendars/primary/events');
        url.searchParams.set('timeMin', timeMin);
        url.searchParams.set('timeMax', timeMax);
        url.searchParams.set('singleEvents', 'true');
        url.searchParams.set('orderBy', 'startTime');
        url.searchParams.set('maxResults', '250');

        const res = await fetch(url.toString(), {
            headers: { Authorization: `Bearer ${session.accessToken}` },
        });

        if (!res.ok) {
            const errText = await res.text();
            if (res.status === 401 || res.status === 403) {
                return Response.json({ error: 'REAUTH_REQUIRED', detail: errText }, { status: 401 });
            }
            throw new Error(`Google Calendar API error (${res.status}): ${errText}`);
        }

        const data = await res.json();
        const items = (data.items || []).map(event => ({
            id: event.id,
            summary: event.summary || '(No title)',
            description: event.description || '',
            location: event.location || '',
            start: event.start?.dateTime || event.start?.date,
            end: event.end?.dateTime || event.end?.date,
            allDay: !event.start?.dateTime && !!event.start?.date,
            htmlLink: event.htmlLink,
            hangoutLink: event.hangoutLink || null,
            colorId: event.colorId || '1',
            status: event.status,
            attendees: (event.attendees || []).map(a => ({ email: a.email, displayName: a.displayName, responseStatus: a.responseStatus })),
        }));

        return Response.json({ events: items, timeZone: data.timeZone || 'UTC' });
    } catch (err) {
        console.error('Error fetching calendar events:', err);
        return Response.json({ error: err.message }, { status: 500 });
    }
}

export async function POST(req) {
    const session = await getServerSession(authOptions);

    if (!session?.accessToken) {
        return Response.json({ error: 'UNAUTHENTICATED' }, { status: 401 });
    }

    try {
        const body = await req.json();
        const { summary, description, location, start, end, allDay } = body;

        if (!summary || !start || !end) {
            return Response.json({ error: 'Missing required fields: summary, start, end' }, { status: 400 });
        }

        const eventPayload = {
            summary,
            description,
            location,
            start: allDay ? { date: start.split('T')[0] } : { dateTime: new Date(start).toISOString() },
            end: allDay ? { date: end.split('T')[0] } : { dateTime: new Date(end).toISOString() },
        };

        const res = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events', {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${session.accessToken}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(eventPayload),
        });

        if (!res.ok) {
            const errText = await res.text();
            if (res.status === 401 || res.status === 403) {
                return Response.json({ error: 'REAUTH_REQUIRED', detail: errText }, { status: 401 });
            }
            throw new Error(`Google API error ${res.status}: ${errText}`);
        }

        const created = await res.json();
        return Response.json({
            id: created.id,
            summary: created.summary,
            description: created.description,
            location: created.location,
            start: created.start?.dateTime || created.start?.date,
            end: created.end?.dateTime || created.end?.date,
            allDay: !created.start?.dateTime && !!created.start?.date,
            htmlLink: created.htmlLink,
            hangoutLink: created.hangoutLink,
        });
    } catch (err) {
        console.error('Error creating calendar event:', err);
        return Response.json({ error: err.message }, { status: 500 });
    }
}

export async function DELETE(req) {
    const session = await getServerSession(authOptions);

    if (!session?.accessToken) {
        return Response.json({ error: 'UNAUTHENTICATED' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const eventId = searchParams.get('eventId');

    if (!eventId) {
        return Response.json({ error: 'Missing eventId parameter' }, { status: 400 });
    }

    try {
        const res = await fetch(`https://www.googleapis.com/calendar/v3/calendars/primary/events/${encodeURIComponent(eventId)}`, {
            method: 'DELETE',
            headers: { Authorization: `Bearer ${session.accessToken}` },
        });

        if (!res.ok && res.status !== 404) {
            const errText = await res.text();
            throw new Error(`Google API error ${res.status}: ${errText}`);
        }

        return Response.json({ success: true, deletedId: eventId });
    } catch (err) {
        console.error('Error deleting calendar event:', err);
        return Response.json({ error: err.message }, { status: 500 });
    }
}
