'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function Home() {
  const router = useRouter();

  // useEffect(() => {
  //   router.push('/dashboard');
  // }, [router]);

  return (
    <div className="flex items-center justify-center gap-12 h-full w-full">
      <button
        className="px-5 py-2 cursor-pointer rounded bg-blue-600 text-white"
        onClick={() => router.push("/auth")}
      >Login</button>
    </div>
  );
}