import { getServerSession } from 'next-auth';
import { authOptions } from '../../../../auth/[...nextauth]/route';

export async function GET(req, { params }) {
    const session = await getServerSession(authOptions);

    if (!session?.accessToken) {
        return Response.json({ error: 'UNAUTHENTICATED' }, { status: 401 });
    }

    const { fileId } = await params;

    try {
        const res = await fetch(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?alt=media`, {
            headers: { Authorization: `Bearer ${session.accessToken}` },
        });

        if (!res.ok) {
            // If it's a native Google Doc / binary, alt=media may fail with 403/400
            const errText = await res.text();
            return Response.json({ error: 'CANNOT_EXPORT_RAW', message: 'Binary or Google Docs format', detail: errText }, { status: 400 });
        }

        const text = await res.text();
        return Response.json({ content: text });
    } catch (err) {
        console.error('Error fetching file content:', err);
        return Response.json({ error: err.message }, { status: 500 });
    }
}

export async function PUT(req, { params }) {
    const session = await getServerSession(authOptions);

    if (!session?.accessToken) {
        return Response.json({ error: 'UNAUTHENTICATED' }, { status: 401 });
    }

    const { fileId } = await params;

    try {
        const body = await req.json();
        const { content, mimeType = 'text/plain' } = body;

        const res = await fetch(`https://www.googleapis.com/upload/drive/v3/files/${encodeURIComponent(fileId)}?uploadType=media`, {
            method: 'PATCH',
            headers: {
                Authorization: `Bearer ${session.accessToken}`,
                'Content-Type': mimeType,
            },
            body: content,
        });

        if (!res.ok) {
            const errText = await res.text();
            throw new Error(`Failed to save file content (${res.status}): ${errText}`);
        }

        const updated = await res.json();
        return Response.json({ success: true, file: updated });
    } catch (err) {
        console.error('Error updating file content:', err);
        return Response.json({ error: err.message }, { status: 500 });
    }
}
