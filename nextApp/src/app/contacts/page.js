"use client"
import { useEffect, useState } from 'react'
import Link from 'next/link';
import Image from 'next/image';

const ContactsPage = () => {
  const [contacts, setContacts] = useState([])
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/contacts`)
      .then(res => res.json())
      .then(data => setContacts(data))
      .catch(err => console.error('Error fetching contacts:', err))
      .finally(() => setLoading(false));
  }, [])

  console.log(contacts[74])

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
      <div className="border-1 border-gray-200 rounded-lg shadow-md overflow-hidden">
        <table className="w-full">
          <thead className="">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Sr. No.</th>
              <th className="px-2 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Phone</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase w-35">Links</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {contacts.length != 0 ? contacts.map((contact, index) => (
              <tr key={index} className="hover:bg-gray-300/50">
                <td className="px-6 py-4 font-medium">{index + 1}</td>
                <td className="py-4">{contact.name}</td>
                <td className="py-4">{contact.phoneNumbers.length > 0 ? contact.phoneNumbers[0].number : ''}</td>
                <td className="py-4">{contact.emails.length > 0 ? contact.emails[0].email : ''}</td>
                <td className="py-4 w-35 flex flex-row gap-2">
                  <Link
                    href={`whatsapp://send?phone=${contact.phoneNumbers.length > 0
                      ? contact.phoneNumbers[0].number.replace(/\D/g, '')
                      : ''
                      }`}
                  >
                    <Image className="w-10 h-10" src={require("../../../public/icon/whatsapp.png")} alt="whatsapp" />
                  </Link>
                  <Link
                    href={`whatsapp://send?phone=${contact.phoneNumbers.length > 0
                      ? contact.phoneNumbers[0].number.replace(/\D/g, '')
                      : ''
                      }`}
                  >
                    <Image className="w-10 h-10" src={require("../../../public/icon/instagram.png")} alt="instagram" />
                  </Link>
                </td>
              </tr>
            )) : <tr className="hover:bg-gray-50">
              <td colSpan={6} className="px-6 py-4 text-center">No Contact found</td>
            </tr>}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default ContactsPage