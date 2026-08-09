import { getServerSession } from 'next-auth';
import { authOptions } from '../../auth/[...nextauth]/route';

export async function GET(req) {
    const session = await getServerSession(authOptions);

    if (!session?.accessToken) {
        return Response.json({ error: 'UNAUTHENTICATED', message: 'Sign in with Google to access Google Drive' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const folderId = searchParams.get('folderId') || 'root';
    const query = searchParams.get('query') || '';

    try {
        let q = `trashed = false`;
        if (query) {
            // Global search across all folders if search query provided
            q += ` and name contains '${query.replace(/'/g, "\\'")}'`;
        } else if (folderId !== 'all') {
            q += ` and '${folderId}' in parents`;
        }

        const url = new URL('https://www.googleapis.com/drive/v3/files');
        url.searchParams.set('q', q);
        url.searchParams.set('fields', 'nextPageToken,files(id,name,mimeType,size,modifiedTime,iconLink,thumbnailLink,webViewLink,webContentLink,parents,shared)');
        url.searchParams.set('orderBy', 'folder,modifiedTime desc,name');
        url.searchParams.set('pageSize', '150');

        const res = await fetch(url.toString(), {
            headers: { Authorization: `Bearer ${session.accessToken}` },
        });

        if (!res.ok) {
            const errText = await res.text();
            if (res.status === 401 || res.status === 403) {
                return Response.json({ error: 'REAUTH_REQUIRED', detail: errText }, { status: 401 });
            }
            throw new Error(`Google Drive API error (${res.status}): ${errText}`);
        }

        const data = await res.json();
        const files = (data.files || []).map(f => ({
            id: f.id,
            name: f.name,
            mimeType: f.mimeType,
            isFolder: f.mimeType === 'application/vnd.google-apps.folder',
            size: f.size ? Number(f.size) : null,
            modifiedTime: f.modifiedTime,
            iconLink: f.iconLink,
            thumbnailLink: f.thumbnailLink,
            webViewLink: f.webViewLink,
            webContentLink: f.webContentLink,
            parents: f.parents || [],
        }));

        return Response.json({ files, folderId });
    } catch (err) {
        console.error('Error fetching Google Drive files:', err);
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
        const { name, isFolder, parentFolderId = 'root', content = '', mimeType = 'text/plain' } = body;

        if (!name) {
            return Response.json({ error: 'Name is required' }, { status: 400 });
        }

        if (isFolder) {
            const res = await fetch('https://www.googleapis.com/drive/v3/files', {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${session.accessToken}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    name,
                    mimeType: 'application/vnd.google-apps.folder',
                    parents: [parentFolderId],
                }),
            });

            if (!res.ok) {
                const errText = await res.text();
                throw new Error(`Failed to create folder (${res.status}): ${errText}`);
            }

            const created = await res.json();
            return Response.json({
                id: created.id,
                name: created.name,
                mimeType: created.mimeType,
                isFolder: true,
                parents: [parentFolderId],
            });
        } else {
            const boundary = '-------314159265358979323846';
            const delimiter = `\r\n--${boundary}\r\n`;
            const closeDelimiter = `\r\n--${boundary}--`;

            const metadata = {
                name,
                mimeType,
                parents: [parentFolderId],
            };

            const multipartRequestBody =
                delimiter +
                'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
                JSON.stringify(metadata) +
                delimiter +
                `Content-Type: ${mimeType}\r\n\r\n` +
                content +
                closeDelimiter;

            const res = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${session.accessToken}`,
                    'Content-Type': `multipart/related; boundary=${boundary}`,
                },
                body: multipartRequestBody,
            });

            if (!res.ok) {
                const errText = await res.text();
                throw new Error(`Failed to upload file (${res.status}): ${errText}`);
            }

            const created = await res.json();
            return Response.json({
                id: created.id,
                name: created.name,
                mimeType: created.mimeType,
                isFolder: false,
                content,
                parents: [parentFolderId],
            });
        }
    } catch (err) {
        console.error('Error creating file/folder in Google Drive:', err);
        return Response.json({ error: err.message }, { status: 500 });
    }
}

export async function DELETE(req) {
    const session = await getServerSession(authOptions);

    if (!session?.accessToken) {
        return Response.json({ error: 'UNAUTHENTICATED' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const fileId = searchParams.get('fileId');

    if (!fileId) {
        return Response.json({ error: 'Missing fileId parameter' }, { status: 400 });
    }

    try {
        const res = await fetch(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}`, {
            method: 'DELETE',
            headers: { Authorization: `Bearer ${session.accessToken}` },
        });

        if (!res.ok && res.status !== 404) {
            const errText = await res.text();
            throw new Error(`Google Drive API error (${res.status}): ${errText}`);
        }

        return Response.json({ success: true, deletedId: fileId });
    } catch (err) {
        console.error('Error deleting Google Drive file:', err);
        return Response.json({ error: err.message }, { status: 500 });
    }
}

export async function PATCH(req) {
    const session = await getServerSession(authOptions);

    if (!session?.accessToken) {
        return Response.json({ error: 'UNAUTHENTICATED' }, { status: 401 });
    }

    try {
        const body = await req.json();
        const { fileId, name } = body;

        if (!fileId || !name) {
            return Response.json({ error: 'Missing fileId or name' }, { status: 400 });
        }

        const res = await fetch(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}`, {
            method: 'PATCH',
            headers: {
                Authorization: `Bearer ${session.accessToken}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ name }),
        });

        if (!res.ok) {
            const errText = await res.text();
            throw new Error(`Google Drive rename error (${res.status}): ${errText}`);
        }

        const updated = await res.json();
        return Response.json(updated);
    } catch (err) {
        console.error('Error renaming file:', err);
        return Response.json({ error: err.message }, { status: 500 });
    }
}
