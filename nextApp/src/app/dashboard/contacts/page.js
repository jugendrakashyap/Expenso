"use client"
import { useEffect, useState } from 'react'
import Link from 'next/link';
import Image from 'next/image';

const ContactsPage = () => {
  const [contacts, setContacts] = useState([])
  const [loading, setLoading] = useState(true);
 console.log(contacts[9]);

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
  }, [])

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="fixed text-2xl font-bold bg-white w-full py-6 pl-6 shadow">Contacts</h1>
      <div className='pt-20'>
        <table className="w-full border-1 border-gray-200 rounded-lg shadow-md overflow-hidden">
          {/* <thead>
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase"></th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Phone</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Links</th>
            </tr>
          </thead> */}
          <tbody className="">
            {contacts.length !== 0 ? contacts.map((contact, index) => {
              const phone = contact.phoneNumbers?.[0]?.number || '';
              const cleanPhone = phone.replace(/\D/g, '');

              return (
                <tr key={contact._id || index} className="flex-row items-center hover:bg-gray-300/50">
                  <td className="py-1 pl-4">
                    <Image
                      src={
                        // contact?.image?.uri
                        //   ? { uri: contact.image.uri }
                           require("../../../../public/icon/person.jpg")
                      }
                      className="w-16 h-16 rounded-full border border-gray-300/50"
                      width={64}
                      height={64}
                      alt='profile-image'
                    />
                  </td>
                  <td className="py-1">{contact.name}</td>
                  <td className="py-1">{phone}</td>
                  <td className="py-1">{contact.emails?.[0]?.email || ''}</td>
                  <td className="py-1 pr-4 flex flex-row gap-2">
                    {phone && (
                      <Link href={`whatsapp://send?phone=${cleanPhone}`}>
                        <Image className="w-10 h-10" src={require("../../../../public/icon/whatsapp.png")} alt="whatsapp" />
                      </Link>
                    )}
                    {/* {phone && (
                      <Link href={`whatsapp://send?phone=${cleanPhone}`}>
                        <Image className="w-10 h-10" src={require("../../../../public/icon/instagram.png")} alt="instagram" />
                      </Link>
                    )} */}
                  </td>
                </tr>
              );
            }) : <tr className="hover:bg-gray-50">
              <td colSpan={5} className="px-6 py-1 text-center">No Contact found</td>
            </tr>}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default ContactsPage