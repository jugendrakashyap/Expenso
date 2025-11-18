'use client';
import { useState, useEffect } from 'react';
import Image from 'next/image';
import axios from 'axios';

const Dashboard = () => {
  const [allEntries, setAllEntries] = useState([]);
  const [entries, setEntries] = useState([]);
  const [totalIncome, setTotalIncome] = useState(0);
  const [totalAmount, setTotalAmount] = useState(0);
  const [petrol, setPetrol] = useState(0);
  const [ration, setRation] = useState(0);
  const [rent, setRent] = useState(0);
  const [essentials, setEssentials] = useState(0);
  const [other, setOther] = useState(0);
  const [filter, setFilter] = useState("All");
  const [monthFilter, setMonthFilter] = useState("");
  const [loading, setLoading] = useState(true);

  const [percentPetrolAmt, setPercentPetrolAmt] = useState("");
  const [percentRationAmt, setPercentRationAmt] = useState("");
  const [percentRentAmt, setPercentRentAmt] = useState("");
  const [percentEssentialsAmt, setPercentEssentialsAmt] = useState("");
  const [percentOtherAmt, setPercentOtherAmt] = useState("");

  useEffect(() => {
    const fetchDrivers = async () => {
      // await axios.get('https://expenso-zvdm.onrender.com/entries')
      await axios.get('http://localhost:4000/entries')
        .then(res => {
          setAllEntries(res.data);
          setEntries(res.data);

          let totalAmt = 0;
          (res.data).map((item) => {
            totalAmt = totalAmt + item.amount;
          })
          setTotalIncome(totalAmt);

          let petrolAmt = 0;
          (res.data).map((item) => {
            (item.expenseCategories).map((exp, index) => {
              if (exp == "Petrol") {
                petrolAmt = petrolAmt + parseInt(item.expenses[index], 10);
              }
            })
          })
          setPercentPetrolAmt(`${parseInt(petrolAmt * 100 / totalAmt)}%`);
          setPetrol(petrolAmt);

          let rationAmt = 0;
          (res.data).map((item) => {
            (item.expenseCategories).map((exp, index) => {
              if (exp == "Ration") {
                rationAmt = rationAmt + parseInt(item.expenses[index], 10);
              }
            })
          })
          setPercentRationAmt(`${parseInt(rationAmt * 100 / totalAmt)}%`);
          setRation(rationAmt);

          let rentAmt = 0;
          (res.data).map((item) => {
            (item.expenseCategories).map((exp, index) => {
              if (exp == "Home Rent") {
                rentAmt = rentAmt + parseInt(item.expenses[index], 10);
              }
            })
          })
          setPercentRentAmt(`${parseInt(rentAmt * 100 / totalAmt)}%`);
          setRent(rentAmt);

          let essentialsAmt = 0;
          (res.data).map((item) => {
            (item.expenseCategories).map((category, index) => {
              if (category == "Home Essentials") {
                essentialsAmt = essentialsAmt + parseInt(item.expenses[index], 10);
              }
            })
          })
          setPercentEssentialsAmt(`${parseInt(essentialsAmt * 100 / totalAmt)}%`);
          setEssentials(essentialsAmt);

          let otherAmt = 0;
          (res.data).map(item => {
            (item.expenseCategories).map((category, index) => {
              if (category == "Other") {
                console.log(item.expenses[index] + " " + item.expenseTypes[index]);
                otherAmt = otherAmt + parseInt(item.expenses[index], 10) || 0;
              }
            })
          })
          setPercentOtherAmt(`${parseInt(otherAmt * 100 / totalAmt)}%`);
          setOther(otherAmt);
        })
        .catch(error => console.error('Error fetching entries:', error))
        .finally(() => setTimeout(() => setLoading(false), 200))

    };
    fetchDrivers();
  }, []);

  useEffect(() => {
    const tempArr = [];
    allEntries.map((item) => {
      if (item.incomeSource == filter) tempArr.push(item);
    })
    setEntries(tempArr);
    if (filter == "All") setEntries(allEntries);
  }, [filter])

  useEffect(() => {
    const tempArr = [];
    allEntries.map((item) => {
      const date = new Date(item.date);
      const month = date.getMonth();
      if (monthFilter == month) {
        tempArr.push(item);
      }
    })
    setEntries(tempArr)
    if (monthFilter == "All") setEntries(allEntries);
  }, [monthFilter])

  useEffect(() => {
    let totalAmt = 0;
    entries.map(item => totalAmt = totalAmt + item.amount);
    setTotalAmount(totalAmt)
  }, [entries])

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

      <div className="p-8">

        {/* Budget Summary Card */}
        <div className="w-fit flex flex-col p-8 rounded-xl shadow-md -100 border border-gray-200 gap-4 flex-wrap">
          <h2 className="text-xl font-bold border-b-2 border-gray-200 pb-4">Budget Summary</h2>
          <div className="flex flex-row items-center gap-4">
            <h3 className="text-sm font-medium w-60">Total Income</h3>
            <div className="w-full rounded">
              <p className="p-2">₹{totalIncome}</p>
              <div className='bg-gray-200 rounded-full'>
                <div className="bg-green-600 h-1 rounded-full w-full"></div>
              </div>
            </div>
          </div>
          <div className="flex flex-row items-center gap-4">
            <h3 className="text-sm font-medium w-60">Petrol - {percentPetrolAmt}</h3>
            <div className="w-full rounded">
              <p className="p-2">₹{petrol}</p>
              <div className='bg-gray-200 rounded-full'>
                <div className="bg-yellow-600 h-1 rounded-full" style={{ width: percentPetrolAmt }}></div>
              </div>
            </div>
          </div>
          <div className="flex flex-row items-center gap-4">
            <h3 className="text-sm font-medium w-60">Ration - {percentRationAmt}</h3>
            <div className="w-full rounded">
              <p className="p-2">₹{ration}</p>
              <div className='bg-gray-200 rounded-full'>
                <div className="bg-orange-600 h-1 rounded-full" style={{ width: percentRationAmt }}></div>
              </div>
            </div>
          </div>
          <div className="flex flex-row items-center gap-4">
            <h3 className="text-sm font-medium w-60">Home Rent - {percentRentAmt}</h3>
            <div className="w-full rounded">
              <p className="p-2">₹{rent}</p>
              <div className='bg-gray-200 rounded-full'>
                <div className="bg-purple-600 h-1 rounded-full" style={{ width: percentRentAmt }}></div>
              </div>
            </div>
          </div>
          <div className="flex flex-row items-center gap-4">
            <h3 className="text-sm font-medium w-60">Essentials - {percentEssentialsAmt}</h3>
            <div className="w-full rounded">
              <p className="p-2">₹{essentials}</p>
              <div className='bg-gray-200 rounded-full'>
                <div className="bg-pink-600 h-1 rounded-full" style={{ width: percentEssentialsAmt }}></div>
              </div>
            </div>
          </div>
          <div className="flex flex-row items-center gap-4">
            <h3 className="text-sm font-medium w-60">Other - {percentOtherAmt}</h3>
            <div className="w-full rounded">
              <p className="p-2">₹{other}</p>
              <div className='bg-gray-200 rounded-full'>
                <div className="bg-pink-600 h-1 rounded-full" style={{ width: percentOtherAmt }}></div>
              </div>
            </div>
          </div>
        </div>

      </div >
    </div >
  );
};

export default Dashboard;