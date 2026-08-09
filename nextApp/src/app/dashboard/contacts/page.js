"use client";
import { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Search, Users, User, Phone, Mail, UserCheck } from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import { ContactsSkeleton } from '@/components/Skeleton';
import { getToken, removeToken } from '../../lib/auth';

const COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#f97316', '#10b981', '#06b6d4', '#f59e0b', '#6366f1'];
const getColor = (name = '') => COLORS[name.charCodeAt(0) % COLORS.length];

const Avatar = ({ name, photo, size = 10 }) => (
  photo
    ? <img src={photo} alt={name} className={`w-${size} h-${size} rounded-full object-cover shrink-0`} referrerPolicy="no-referrer" />
    : <div
      className={`w-${size} h-${size} rounded-full flex items-center justify-center text-white font-semibold shrink-0`}
      style={{ background: getColor(name), fontSize: size > 10 ? '1.5rem' : '1rem' }}
    >
      {name?.[0]?.toUpperCase() || '?'}
    </div>
);

const PhoneIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81a19.79 19.79 0 01-3.07-8.67A2 2 0 012 0h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.09 7.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z" />
  </svg>
);

const WAIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="#25D366">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
);

const MailIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#6366f1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="4" width="20" height="16" rx="2" /><path d="M2 7l10 7 10-7" />
  </svg>
);

const GooglePhotosIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 12h5.985A5.985 5.985 0 1 0 12 6.015V12z" fill="#ea4335" />
    <path d="M12 12v5.985A5.985 5.985 0 1 0 17.985 12H12z" fill="#fbbc04" />
    <path d="M12 12H6.015A5.985 5.985 0 1 0 12 17.985V12z" fill="#34a853" />
    <path d="M12 12V6.015A5.985 5.985 0 1 0 6.015 12H12z" fill="#4285f4" />
  </svg>
);

const Section = ({ title, children }) => (
  <div>
    <p className="text-xs font-semibold uppercase mb-2" style={{ color: 'var(--text-muted)' }}>{title}</p>
    {children}
  </div>
);

const InfoRow = ({ label, value }) => (
  <div className="flex justify-between py-1.5 border-b last:border-0 text-sm" style={{ borderColor: 'var(--border)' }}>
    <span style={{ color: 'var(--text-muted)' }}>{label}</span>
    <span className="font-medium text-right max-w-xs">{value}</span>
  </div>
);

const PhotosGallery = ({ contact, onClose }) => {
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [lightbox, setLightbox] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch(`/api/photos/search?name=${encodeURIComponent(contact.name)}`);
        const data = await res.json();
        console.log(data);
        if (data.error === 'REAUTH_REQUIRED') {
          setError('REAUTH_REQUIRED');
          return;
        }
        if (!res.ok) throw new Error(data.error);
        setPhotos(data.photos);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [contact.name]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.6)' }} onClick={onClose}>
      <div
        className="profile-scroll relative w-full max-w-2xl rounded-2xl shadow-2xl overflow-y-auto"
        style={{ background: 'var(--surface)', maxHeight: '88vh' }}
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b" style={{ borderColor: 'var(--border)' }}>
          <div className="flex items-center gap-2">
            <GooglePhotosIcon />
            <span className="font-semibold text-sm">{contact.name}&apos;{'s'} Photos</span>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full hover:opacity-70" style={{ background: 'var(--surface-muted)' }}>✕</button>
        </div>

        <div className="p-4">
          {loading && (
            <div className="flex items-center justify-center py-16" style={{ color: 'var(--text-muted)' }}>
              <svg className="animate-spin mr-2" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" opacity=".25" /><path d="M21 12a9 9 0 00-9-9" />
              </svg>
              Loading photos...
            </div>
          )}
          {error === 'REAUTH_REQUIRED' && (
            <div className="flex flex-col items-center py-16 gap-3 text-center">
              <GooglePhotosIcon />
              <p className="text-sm font-medium">Google Photos permission required</p>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Sign out and sign back in to grant access to Google Photos.</p>
              <button
                onClick={() => signOut()}
                className="mt-2 px-4 py-2 rounded-lg text-sm font-medium"
                style={{ background: '#4285F4', color: '#fff' }}
              >Sign out & reconnect</button>
            </div>
          )}
          {error && error !== 'REAUTH_REQUIRED' && <p className="text-center py-16 text-sm text-red-500">{error}</p>}
          {!loading && !error && photos.length === 0 && (
            <div className="flex flex-col items-center py-16 gap-3" style={{ color: 'var(--text-muted)' }}>
              <GooglePhotosIcon />
              <p className="text-sm">No photos found</p>
            </div>
          )}
          {!loading && photos.length > 0 && (
            <div className="grid grid-cols-3 gap-2">
              {photos.map(photo => (
                <img
                  key={photo.id}
                  src={photo.url}
                  alt={photo.filename}
                  className="w-full aspect-square object-cover rounded-lg cursor-pointer hover:opacity-90 transition-opacity"
                  onClick={() => setLightbox(photo)}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {lightbox && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.92)' }} onClick={() => setLightbox(null)}>
          <img src={lightbox.fullUrl} alt={lightbox.filename} className="max-w-full max-h-full rounded-lg object-contain" style={{ maxHeight: '90vh' }} />
          <button className="absolute top-4 right-4 w-9 h-9 flex items-center justify-center rounded-full text-white hover:opacity-70" style={{ background: 'rgba(255,255,255,0.15)' }} onClick={() => setLightbox(null)}>✕</button>
        </div>
      )}
    </div>
  );
};

const ContactProfile = ({ contact, onClose }) => {
  if (!contact) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.5)' }} onClick={onClose}>
      <div
        className="profile-scroll relative w-full max-w-lg rounded-2xl shadow-2xl overflow-y-auto"
        style={{ background: 'var(--surface)', maxHeight: '88vh' }}
        onClick={e => e.stopPropagation()}
      >
        <button onClick={onClose} className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full hover:opacity-70 z-10" style={{ background: 'var(--surface-muted)' }}>✕</button>

        <div className="h-24 rounded-t-2xl" style={{ background: getColor(contact.name) }} />
        <div className="flex flex-col items-center -mt-10 pb-5 px-6 border-b" style={{ borderColor: 'var(--border)' }}>
          {contact.photo
            ? <img src={contact.photo} alt={contact.name} className="w-20 h-20 rounded-full object-cover" style={{ border: '4px solid var(--surface)' }} referrerPolicy="no-referrer" />
            : <div className="w-20 h-20 rounded-full flex items-center justify-center text-white text-3xl font-bold" style={{ background: getColor(contact.name), border: '4px solid var(--surface)' }}>{contact.name?.[0]?.toUpperCase() || '?'}</div>
          }
          <h2 className="text-xl font-bold mt-3">{contact.name}</h2>
          {contact.nickname && <p className="text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>"{contact.nickname}"</p>}
          <div className="flex flex-wrap items-center justify-center gap-2 mt-2">
            {contact.jobTitle && <span className="px-2 py-0.5 rounded-full text-xs" style={{ background: 'var(--surface-muted)', color: 'var(--text-muted)' }}>{contact.jobTitle}</span>}
            {contact.organization && <span className="px-2 py-0.5 rounded-full text-xs" style={{ background: 'var(--surface-muted)', color: 'var(--text-muted)' }}>{contact.organization}</span>}
            {contact.isFavorite && <span className="text-yellow-400 text-xs">★ Favorite</span>}
          </div>
        </div>

        <div className="px-6 py-5 space-y-5">
          {contact.phoneNumbers?.length > 0 && (
            <Section title="Phone">
              {contact.phoneNumbers.map((p, i) => {
                const clean = p.number?.replace(/\D/g, '');
                return (
                  <div key={i} className="flex items-center justify-between py-2 border-b last:border-0" style={{ borderColor: 'var(--border)' }}>
                    <div>
                      <p className="text-sm font-medium">{p.number}</p>
                      {p.label && <p className="text-xs capitalize" style={{ color: 'var(--text-muted)' }}>{p.label}</p>}
                    </div>
                    <div className="flex gap-2">
                      <Link href={`tel:${clean}`} className="p-2 rounded-lg hover:opacity-70" style={{ background: 'var(--surface-muted)' }}><PhoneIcon /></Link>
                      <Link href={`whatsapp://send?phone=${clean}`} className="p-2 rounded-lg hover:opacity-70" style={{ background: 'var(--surface-muted)' }}><WAIcon /></Link>
                    </div>
                  </div>
                );
              })}
            </Section>
          )}

          {contact.emails?.length > 0 && (
            <Section title="Email">
              {contact.emails.map((e, i) => (
                <div key={i} className="flex items-center justify-between py-2 border-b last:border-0" style={{ borderColor: 'var(--border)' }}>
                  <div>
                    <p className="text-sm font-medium">{e.email}</p>
                    {e.label && <p className="text-xs capitalize" style={{ color: 'var(--text-muted)' }}>{e.label}</p>}
                  </div>
                  <Link href={`mailto:${e.email}`} className="p-2 rounded-lg hover:opacity-70" style={{ background: 'var(--surface-muted)' }}><MailIcon /></Link>
                </div>
              ))}
            </Section>
          )}

          {contact.addresses?.length > 0 && (
            <Section title="Address">
              {contact.addresses.map((a, i) => (
                <InfoRow key={i} label={a.label || 'Address'} value={a.formatted} />
              ))}
            </Section>
          )}

          {(contact.organization || contact.jobTitle) && (
            <Section title="Work">
              {contact.organization && <InfoRow label="Company" value={contact.organization} />}
              {contact.jobTitle && <InfoRow label="Title" value={contact.jobTitle} />}
            </Section>
          )}

          {(contact.birthday || contact.nickname) && (
            <Section title="Personal">
              {contact.birthday && <InfoRow label="Birthday" value={contact.birthday} />}
              {contact.nickname && <InfoRow label="Nickname" value={contact.nickname} />}
            </Section>
          )}

          {contact.bio && (
            <Section title="About">
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>{contact.bio}</p>
            </Section>
          )}

          {contact.websites?.length > 0 && (
            <Section title="Websites">
              {contact.websites.map((w, i) => (
                <div key={i} className="flex items-center justify-between py-1.5 border-b last:border-0" style={{ borderColor: 'var(--border)' }}>
                  <span className="text-xs" style={{ color: 'var(--text-muted)' }}>{w.label || 'Website'}</span>
                  <Link href={w.url} target="_blank" className="text-sm font-medium text-blue-500 hover:underline truncate max-w-xs">{w.url}</Link>
                </div>
              ))}
            </Section>
          )}

          {contact.relations?.length > 0 && (
            <Section title="Relations">
              {contact.relations.map((r, i) => (
                <InfoRow key={i} label={r.label || 'Related'} value={r.name} />
              ))}
            </Section>
          )}
        </div>
      </div>
    </div>
  );
};

export default function ContactsPage() {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [photosContact, setPhotosContact] = useState(null);
  const [syncMsg, setSyncMsg] = useState('');
  const [needsReauth, setNeedsReauth] = useState(false);
  const { data: session, status } = useSession();
  const router = useRouter();
  const isAuthed = status === 'authenticated' || !!getToken();

  const handleDisconnect = async () => {
    removeToken();
    await signOut({ redirect: false });
    router.replace('/login');
  };

  const fetchContacts = async () => {
    setLoading(true);
    setNeedsReauth(false);
    try {
      if (status !== 'authenticated' && !getToken()) {
        setLoading(false);
        return;
      }
      // Call the Next.js API route — it fetches live from Google People API
      const res = await fetch('/api/contacts');
      const data = await res.json();

      if (!res.ok) {
        if (data.error === 'REAUTH_REQUIRED') {
          setNeedsReauth(true);
          return;
        }
        throw new Error(data.error || 'Failed to load contacts');
      }

      setContacts(data);
      setSyncMsg(`✓ ${data.length} contacts loaded`);
    } catch (err) {
      setSyncMsg(`✗ ${err.message}`);
    } finally {
      setLoading(false);
      setTimeout(() => setSyncMsg(''), 4000);
    }
  };

  useEffect(() => {
    if (status === 'loading') return;
    if (isAuthed) fetchContacts();
    else setLoading(false);
  }, [status, session]);

  const filtered = useMemo(() =>
    contacts.filter(c => c.name?.toLowerCase().includes(search.toLowerCase())),
    [contacts, search]
  );

  const shuffled = useMemo(() => {
    const arr = [...filtered];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }, [filtered]);

  if (loading) return <ContactsSkeleton />;

  if (!isAuthed) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4" style={{ color: 'var(--text-muted)' }}>
      <div className="w-16 h-16 rounded-full flex items-center justify-center border" style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)' }}>
        <User size={32} />
      </div>
      <p className="text-lg font-semibold" style={{ color: 'var(--text)' }}>Please login to view contacts</p>
      <a href="/login" className="px-5 py-2.5 rounded-xl text-sm font-semibold hover:opacity-90 shadow-xs" style={{ background: 'var(--text)', color: 'var(--bg)' }}>Go to Login</a>
    </div>
  );

  if (needsReauth) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-5 px-6 text-center">
      <div className="w-16 h-16 rounded-full flex items-center justify-center" style={{ background: 'var(--surface-muted)' }}>
        <svg viewBox="0 0 48 48" width="36" height="36"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.18 1.48-4.97 2.29-8.16 2.29-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>
      </div>
      <div>
        <p className="text-lg font-bold mb-1" style={{ color: 'var(--text)' }}>Google Contacts Permission Required</p>
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>Sign out and sign back in with Google to grant access to your contacts.</p>
      </div>
      <button
        onClick={() => signOut({ callbackUrl: '/login' })}
        className="px-6 py-2.5 rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity shadow-xs cursor-pointer"
        style={{ background: 'var(--text)', color: 'var(--bg)' }}
      >
        Sign out &amp; Reconnect with Google
      </button>
    </div>
  );

  return (
    <div className="min-h-screen">
      <div className="">
          <PageHeader title={`Contacts (${contacts.length})`}>
            <div className="relative flex items-center">
              <Search className="absolute left-3 w-4 h-4" style={{ color: 'var(--text-muted)' }} />
              <input
                type="text"
                placeholder="Search contacts..."
                className="border rounded-xl pl-9 pr-4 py-2 text-sm outline-none focus:ring-2 focus:ring-neutral-400 focus:border-transparent w-full sm:w-64 transition-all"
                style={{ borderColor: 'var(--border)', background: 'var(--input-bg)', color: 'var(--text)' }}
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
          </PageHeader>
        {syncMsg && <p className={`text-xs px-6 pb-2 ${syncMsg.startsWith('✓') ? 'text-green-600' : 'text-red-500'}`}>{syncMsg}</p>}
      </div>

      <div className="px-4 py-4">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center py-24 gap-2" style={{ color: 'var(--text-muted)' }}>
            <Users size={36} className="opacity-40" />
            <p className="text-sm font-medium">No contacts found</p>
          </div>
        ) : (
          <>
            <div className="grid px-3 pb-2 text-xs font-semibold uppercase" style={{ gridTemplateColumns: '2fr 1.5fr 2fr auto', color: 'var(--text-muted)' }}>
              <span>Name</span>
              <span>Phone</span>
              <span>Email</span>
              <span></span>
            </div>
            {shuffled.map((contact, i) => (
              <div
                key={contact._id || i}
                className="w-full grid items-center px-3 py-2.5 rounded-lg cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 border-b border-black/10 dark:border-white/10"
                style={{ gridTemplateColumns: '2fr 1.5fr 2fr auto', marginBottom: '2px' }}
                onClick={() => setSelected(contact)}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar name={contact.name} photo={contact.photo} size={9} />
                  <span className="font-medium text-sm truncate">
                    {contact.name}
                    {contact.isFavorite && <span className="ml-1 text-yellow-400">★</span>}
                  </span>
                </div>
                <span className="text-sm truncate pr-4" style={{ color: 'var(--text-muted)' }}>
                  {contact.phoneNumbers?.[0]?.number || '—'}
                </span>
                <span className="text-sm truncate" style={{ color: 'var(--text-muted)' }}>
                  {contact.emails?.[0]?.email || '—'}
                </span>
                <div className="flex gap-1 shrink-0" onClick={e => e.stopPropagation()}>
                  {contact.phoneNumbers?.[0]?.number && (() => {
                    const clean = contact.phoneNumbers[0].number.replace(/\D/g, '');
                    return (
                      <>
                        <Link href={`tel:${clean}`} className="p-1.5 rounded-lg hover:opacity-70" style={{ background: 'var(--border)' }}><PhoneIcon /></Link>
                        <Link href={`whatsapp://send?phone=${clean}`} className="p-1.5 rounded-lg hover:opacity-70" style={{ background: 'var(--border)' }}><WAIcon /></Link>
                      </>
                    );
                  })()}
                  <div
                    className="p-1.5 rounded-lg hover:opacity-70 cursor-pointer"
                    style={{ background: 'var(--border)' }}
                    onClick={() => setPhotosContact(contact)}
                  >
                    <GooglePhotosIcon />
                  </div>
                </div>
              </div>
            ))}
          </>
        )}
      </div>

      <ContactProfile contact={selected} onClose={() => setSelected(null)} />
      {photosContact && <PhotosGallery contact={photosContact} onClose={() => setPhotosContact(null)} />}
    </div>
  );
}
