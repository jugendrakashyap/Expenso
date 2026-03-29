"use client";
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import PageHeader from '@/components/PageHeader';

const ContactsPage = () => {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetchContacts = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/contacts`);
        const data = await res.json();
        setContacts(data);
      } catch (err) {
        console.error('Error fetching contacts:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchContacts();
  }, []);

  const filtered = contacts.filter(c =>
    c.name?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4" />
        <p style={{ color: 'var(--text-muted)' }}>Loading...</p>
      </div>
    </div>
  );

  return (
    <div>
      {/* Sticky header */}
      <div
        className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 border-b shadow-sm"
        style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
      >
        <PageHeader title={`Contacts (${contacts.length})`} />
          <input
            type="text"
            placeholder="Search contacts..."
            className="border rounded-lg px-3 py-2 text-sm outline-none"
            style={{ borderColor: 'var(--border)', background: 'var(--input-bg)' }}
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
      </div>

      <table className="w-full">
        <tbody>
          {filtered.length ? filtered.map((contact, index) => {
            const phone = contact.phoneNumbers?.[0]?.number || '';
            const cleanPhone = phone.replace(/\D/g, '');
            return (
              <tr
                key={contact._id || index}
                className="flex items-center transition-colors"
                style={{ borderBottom: '1px solid var(--border)' }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-muted)'}
                onMouseLeave={e => e.currentTarget.style.background = ''}
              >
                <td className="py-2 pl-4 w-20">
                  <Image
                    src={require('../../../../public/icon/person.jpg')}
                    className="w-12 h-12 rounded-full border"
                    style={{ borderColor: 'var(--border)' }}
                    width={48}
                    height={48}
                    alt="profile"
                  />
                </td>
                <td className="py-2 flex-1 font-medium">{contact.name}</td>
                <td className="py-2 flex-1 text-sm" style={{ color: 'var(--text-muted)' }}>{phone}</td>
                <td className="py-2 flex-1 text-sm" style={{ color: 'var(--text-muted)' }}>{contact.emails?.[0]?.email || ''}</td>
                <td className="py-2 pr-4">
                  {phone && (
                    <Link href={`whatsapp://send?phone=${cleanPhone}`}>
                      <Image className="w-9 h-9" src={require('../../../../public/icon/whatsapp.png')} alt="whatsapp" />
                    </Link>
                  )}
                </td>
              </tr>
            );
          }) : (
            <tr>
              <td colSpan={5} className="py-16 text-center" style={{ color: 'var(--text-muted)' }}>No contacts found</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default ContactsPage;
