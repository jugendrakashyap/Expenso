import { getServerSession } from 'next-auth';
import { authOptions } from '../../auth/[...nextauth]/route';

let localProfiles = {};

export async function GET(req) {
  const session = await getServerSession(authOptions);
  const userEmail = session?.user?.email;

  if (!userEmail) {
    return Response.json({ error: 'Unauthorized. Guest access is not allowed.' }, { status: 401 });
  }

  const defaultUsername = session.user.name
    ? session.user.name.toLowerCase().replace(/\s+/g, '_')
    : 'user';

  const profile = localProfiles[userEmail] || {
    name: session.user.name || 'User',
    username: defaultUsername,
    email: userEmail,
    avatar: session.user.image || session.user.avatar || '',
    phone: '',
    occupation: 'Professional',
    company: '',
    location: 'India',
    dob: '',
    gender: 'Prefer not to say',
    currency: 'INR (₹)',
    monthlyBudget: '50000',
    website: '',
    bio: 'Managing my personal finance and productivity with Expenso.',
  };

  return Response.json({ profile });
}

export async function PUT(req) {
  const session = await getServerSession(authOptions);
  const userEmail = session?.user?.email;

  if (!userEmail) {
    return Response.json({ error: 'Unauthorized. Guest access is not allowed.' }, { status: 401 });
  }

  try {
    const body = await req.json();

    localProfiles[userEmail] = {
      ...localProfiles[userEmail],
      ...body,
      email: userEmail,
      updatedAt: new Date().toISOString(),
    };

    return Response.json({
      success: true,
      message: 'Profile updated successfully',
      profile: localProfiles[userEmail],
    });
  } catch (err) {
    console.error('Error updating profile:', err);
    return Response.json({ error: err.message }, { status: 500 });
  }
}
