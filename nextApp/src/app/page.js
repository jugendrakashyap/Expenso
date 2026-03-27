'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function Home() {
  const router = useRouter();
  const [password, setPassword] = useState('');

  const handleEnter = () => {
    if (password === 'anything') {
      router.push('/dashboard');
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      handleEnter();
    }
  };

  return (
    <div className="flex items-center justify-center gap-12 h-screen w-full">
      <input
        className='border border-gray-200 outline-none p-4 rounded-lg'
        type="password"
        onChange={(e) => setPassword(e.target.value)}
        onKeyDown={(e) => handleKeyDown(e)}
        placeholder='Enter password'
      />
    </div>
  );
}