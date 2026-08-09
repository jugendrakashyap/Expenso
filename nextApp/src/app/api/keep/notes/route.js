import { getServerSession } from 'next-auth';
import { authOptions } from '../../auth/[...nextauth]/route';

export async function GET(req) {
  const session = await getServerSession(authOptions);

  if (!session?.accessToken) {
    return Response.json({ error: 'UNAUTHENTICATED', message: 'Sign in with Google to access Google Keep' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const pageToken = searchParams.get('pageToken') || '';

  try {
    const url = new URL('https://keep.googleapis.com/v1/notes');
    url.searchParams.set('pageSize', '100');
    if (pageToken) url.searchParams.set('pageToken', pageToken);

    const res = await fetch(url.toString(), {
      headers: { Authorization: `Bearer ${session.accessToken}` },
    });

    if (!res.ok) {
      const errText = await res.text();
      let errObj = {};
      try { errObj = JSON.parse(errText); } catch(e) {}
      console.warn('Google Keep API Note:', res.status, errText);

      if (res.status === 401 || res.status === 403) {
        return Response.json({
          error: 'KEEP_AUTH_NOTICE',
          detail: errObj.error?.message || errText,
          notes: [],
        }, { status: 200 });
      }
      return Response.json({ error: errObj.error?.message || 'Keep API Error', notes: [] }, { status: res.status });
    }

    const data = await res.json();
    const notes = (data.notes || []).map(n => {
      let textContent = '';
      if (n.body?.text?.text) {
        textContent = n.body.text.text;
      } else if (n.body?.list?.listItems) {
        textContent = n.body.list.listItems.map(i => `${i.checked ? '☑' : '☐'} ${i.text?.text || ''}`).join('\n');
      }

      return {
        id: n.name ? n.name.replace('notes/', '') : n.id,
        title: n.title || 'Untitled',
        content: textContent,
        createTime: n.createTime,
        updateTime: n.updateTime,
        trashTime: n.trashTime,
        color: n.color || 'DEFAULT',
        isPinned: false,
        source: 'google_keep',
      };
    });

    return Response.json({ notes, nextPageToken: data.nextPageToken || null });
  } catch (err) {
    console.error('Error fetching Google Keep notes:', err);
    return Response.json({ error: err.message, notes: [] }, { status: 500 });
  }
}

export async function POST(req) {
  const session = await getServerSession(authOptions);

  if (!session?.accessToken) {
    return Response.json({ error: 'UNAUTHENTICATED' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { title = '', content = '', color = 'DEFAULT' } = body;

    const res = await fetch('https://keep.googleapis.com/v1/notes', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        title,
        body: {
          text: {
            text: content,
          },
        },
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error('Failed to create Keep note:', res.status, errText);
      return Response.json({ error: errText }, { status: res.status });
    }

    const created = await res.json();
    return Response.json({
      id: created.name ? created.name.replace('notes/', '') : created.id,
      title: created.title || title,
      content: created.body?.text?.text || content,
      createTime: created.createTime || new Date().toISOString(),
      updateTime: created.updateTime || new Date().toISOString(),
      color: color,
      source: 'google_keep',
    });
  } catch (err) {
    console.error('Error creating Google Keep note:', err);
    return Response.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(req) {
  const session = await getServerSession(authOptions);

  if (!session?.accessToken) {
    return Response.json({ error: 'UNAUTHENTICATED' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const noteId = searchParams.get('id');

  if (!noteId) {
    return Response.json({ error: 'Missing noteId' }, { status: 400 });
  }

  try {
    const formattedId = noteId.startsWith('notes/') ? noteId : `notes/${noteId}`;
    const res = await fetch(`https://keep.googleapis.com/v1/${formattedId}:delete`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${session.accessToken}` },
    });

    if (!res.ok && res.status !== 404) {
      const errText = await res.text();
      return Response.json({ error: errText }, { status: res.status });
    }

    return Response.json({ success: true, deletedId: noteId });
  } catch (err) {
    console.error('Error deleting Keep note:', err);
    return Response.json({ error: err.message }, { status: 500 });
  }
}
