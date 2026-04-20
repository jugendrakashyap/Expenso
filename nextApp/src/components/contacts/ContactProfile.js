import React from 'react'
import Link from 'next/link';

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

const Section = ({ title, children }) => (
  <div>
    <p className="text-xs font-semibold uppercase mb-2" style={{ color: 'var(--text-muted)' }}>{title}</p>
    {children}
  </div>
);

export default function ContactProfile({ contact, onClose }) {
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