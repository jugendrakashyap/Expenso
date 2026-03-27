'use client';
import Image from 'next/image';
import BudgetSummaryCard from '@/components/BudgetSummaryCard';
import TimeCard from '@/components/TimeCard';
import { decode } from 'jsonwebtoken';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

const Dashboard = () => {
  const router = useRouter();

  // useEffect(() => {
  //   const token = localStorage.getItem("token");
  //   if (!token) {
  //     router.push("/login")
  //   }
  //   else {
  //     const decoded = decode(token);
  //     if (decoded.exp < Date.now()) {
  //       localStorage.removeItem("token");
  //       router.push("/login")
  //     }
  //   }
  // }, [])
  return (
    <div className="min-h-screen">

      {/* Top Header */}
      <div className=" border-b border-gray-300/50 shadow-lg px-8 py-5 h-24">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <div className="flex items-center space-x-4">
            <button className="p-2 text-gray-400 hover:text-gray-600 text-xl">
              🔔
            </button>
            <Image className="rounded-full" src={"/images/profile.jpg"} width={50} height={50} alt='profile' />
          </div>
        </div>
      </div>

      <div className='p-6 flex flex-wrap gap-6'>
        {/* <TimeCard /> */}
        {/* <BudgetSummaryCard /> */}
      </div>

    </div >
  );
};

export default Dashboard;