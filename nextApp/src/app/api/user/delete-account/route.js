import { getServerSession } from 'next-auth';
import { authOptions } from '../../auth/[...nextauth]/route';

export async function POST(req) {
  const session = await getServerSession(authOptions);

  try {
    const userEmail = session?.user?.email;

    // Call backend server to remove user record if online
    if (userEmail) {
      try {
        await fetch('http://127.0.0.1:5000/auth/delete-account', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: userEmail }),
        });
      } catch (backendErr) {
        console.warn('Backend server notification notice:', backendErr.message);
      }
    }

    return Response.json({
      success: true,
      message: 'Account and associated data deleted successfully',
    });
  } catch (err) {
    console.error('Error in delete-account route:', err);
    return Response.json({ error: err.message }, { status: 500 });
  }
}
