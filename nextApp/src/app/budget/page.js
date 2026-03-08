'use client';
import { useState, useEffect } from 'react';
import axios from 'axios';
import Toast from '@/components/Toast';
import AddEntry from '@/components/AddEntry';
import ViewEntry from '@/components/ViewEntry';
import EditEntry from '@/components/EditEntry';
import DeleteEntry from '@/components/DeleteEntry';

const Budget = () => {
  const [allEntries, setAllEntries] = useState([]);
  const [entries, setEntries] = useState([]);
  const [entry, setEntry] = useState();
  const [totalIncome, setTotalIncome] = useState(0);
  const [totalAmount, setTotalAmount] = useState(0);
  const [petrol, setPetrol] = useState(0);
  const [ration, setRation] = useState(0);
  const [rent, setRent] = useState(0);
  const [essentials, setEssentials] = useState(0);
  const [other, setOther] = useState(0);
  const [id, setId] = useState("");
  const [filter, setFilter] = useState("All");
  const [monthFilter, setMonthFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [popup, setPopup] = useState("");
  const [toastMsg, setToastMsg] = useState("Toast message!")

  const [percentPetrolAmt, setPercentPetrolAmt] = useState("");
  const [percentRationAmt, setPercentRationAmt] = useState("");
  const [percentRentAmt, setPercentRentAmt] = useState("");
  const [percentEssentialsAmt, setPercentEssentialsAmt] = useState("");
  const [percentOtherAmt, setPercentOtherAmt] = useState("");
  
  useEffect(() => {
    const fetchDrivers = async () => {
      // await axios.get('https://expenso-zvdm.onrender.com/entries')
        // await axios.get('http://localhost:4000/entries')
        await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/entries`)
        .then(res => {
          setAllEntries(res.data);
          setEntries(res.data);
        })
        .catch(error => console.error('Error fetching entries:', error))
        .finally(() => setTimeout(() => setLoading(false), 200))

    };
    fetchDrivers();
  }, []);

  // useEffect(() => {
  //   let totalAmt = 0;
  //   entries.map((item) => {
  //     totalAmt = totalAmt + item.amount;
  //   })
  //   setTotalIncome(totalAmt);

  //   let petrolAmt = 0;
  //   entries.map((item) => {
  //     (item.expenseCategories).map((exp, index) => {
  //       if (exp == "Petrol") {
  //         petrolAmt = petrolAmt + parseInt(item.expenses[index], 10);
  //       }
  //     })
  //   })
  //   setPercentPetrolAmt(`${parseInt(petrolAmt * 100 / totalAmt)}%`);
  //   setPetrol(petrolAmt);

  //   let rationAmt = 0;
  //   entries.map((item) => {
  //     (item.expenseCategories).map((exp, index) => {
  //       if (exp == "Ration") {
  //         rationAmt = rationAmt + parseInt(item.expenses[index], 10);
  //       }
  //     })
  //   })
  //   setPercentRationAmt(`${parseInt(rationAmt * 100 / totalAmt)}%`);
  //   setRation(rationAmt);

  //   let rentAmt = 0;
  //   entries.map((item) => {
  //     (item.expenseCategories).map((exp, index) => {
  //       if (exp == "Home Rent") {
  //         rentAmt = rentAmt + parseInt(item.expenses[index], 10);
  //       }
  //     })
  //   })
  //   setPercentRentAmt(`${parseInt(rentAmt * 100 / totalAmt)}%`);
  //   setRent(rentAmt);

  //   let essentialsAmt = 0;
  //   entries.map((item) => {
  //     (item.expenseCategories).map((category, index) => {
  //       if (category == "Home Essentials") {
  //         essentialsAmt = essentialsAmt + parseInt(item.expenses[index], 10);
  //       }
  //     })
  //   })
  //   setPercentEssentialsAmt(`${parseInt(essentialsAmt * 100 / totalAmt)}%`);
  //   setEssentials(essentialsAmt);

  //   let otherAmt = 0;
  //   entries.map(item => {
  //     (item.expenseCategories).map((category, index) => {
  //       if (category == "Other") {
  //         otherAmt = otherAmt + parseInt(item.expenses[index], 10) || 0;
  //       }
  //     })
  //   })
  //   setPercentOtherAmt(`${parseInt(otherAmt * 100 / totalAmt)}%`);
  //   setOther(otherAmt);
  // }, [entries])

  useEffect(() => {
    if (!entries.length) {
      setTotalIncome(0);
      setPetrol(0);
      setRation(0);
      setRent(0);
      setEssentials(0);
      setOther(0);
      return;
    }

    let total = 0;
    let categoryTotals = { Petrol: 0, Ration: 0, "Home Rent": 0, "Home Essentials": 0, Other: 0 };

    entries.forEach(item => {
      total += Number(item.amount);

      item.expenseCategories.forEach((cat, i) => {
        const amt = Number(item.expenses[i]) || 0;
        if (categoryTotals.hasOwnProperty(cat)) {
          categoryTotals[cat] += amt;
        }
      });
    });

    setTotalIncome(total);
    setPetrol(categoryTotals["Petrol"]);
    setRation(categoryTotals["Ration"]);
    setRent(categoryTotals["Home Rent"]);
    setEssentials(categoryTotals["Home Essentials"]);
    setOther(categoryTotals["Other"]);

    // Percentages
    const pct = (x) => total ? `${Math.floor((x / total) * 100)}%` : "0%";

    setPercentPetrolAmt(pct(categoryTotals["Petrol"]));
    setPercentRationAmt(pct(categoryTotals["Ration"]));
    setPercentRentAmt(pct(categoryTotals["Home Rent"]));
    setPercentEssentialsAmt(pct(categoryTotals["Home Essentials"]));
    setPercentOtherAmt(pct(categoryTotals["Other"]));

  }, [entries]);


  useEffect(() => {
    const tempArr = [];
    allEntries.map((item) => {
      if (item.incomeSource == filter) tempArr.push(item);
    })
    setEntries(tempArr);
    if (filter == "All") setEntries(allEntries);
  }, [filter, allEntries])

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
  }, [monthFilter, allEntries])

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

  let content;
  if (popup == "AddEntry") {
    content = <AddEntry setPopup={setPopup} setToastMsg={setToastMsg} />
  } else if (popup == "View") {
    content = <ViewEntry setPopup={setPopup} entry={entry} />
  } else if (popup == "EditEntry") {
    content = <EditEntry setPopup={setPopup} id={id} setId={setId} setToastMsg={setToastMsg} entry={entry} />
  } else if (popup == "DeleteEntry") {
    content = <DeleteEntry setPopup={setPopup} id={id} setId={setId} setToastMsg={setToastMsg} />
  } else if (popup == "Toast") {
    content = <Toast setPopup={setPopup} toastMsg={toastMsg} />
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Budget Management</h1>
        <div className="flex space-x-2">
          <button
            className="px-4 py-2 rounded-lg bg-blue-600 text-white cursor-pointer"
            onClick={() => {
              setPopup("AddEntry");
            }}
          >
            Add Entry
          </button>
        </div>
      </div>

      {/* Show popup */}
      {content}

      {/* Summary Cards */}
      <div className="flex flex-wrap gap-5 mb-4">
        <div className="min-w-fit w-40 border-2 border-green-600 p-6 rounded-lg shadow-xl">
          <h3 className="text-sm font-medium text-gray-500 mb-2">Total Income</h3>
          <p className="text-2xl font-bold">₹{totalIncome}</p>
          <div className="w-full bg-gray-200 rounded-full h-1 mt-2">
            <div className="bg-green-600 h-1 rounded-full w-full"></div>
          </div>
        </div>
        <div className="min-w-fit w-40 border-2 border-yellow-600 p-6 rounded-lg shadow-xl">
          <h3 className="text-sm font-medium text-gray-500 mb-2">Petrol - {percentPetrolAmt}</h3>
          <p className="text-2xl font-bold">₹{petrol}</p>
          <div className="w-full bg-gray-200 rounded-full h-1 mt-2">
            <div className="bg-yellow-600 h-1 rounded-full" style={{ width: percentPetrolAmt }}></div>
          </div>
        </div>
        <div className="min-w-fit w-40 border-2 border-orange-600 p-6 rounded-lg shadow-xl">
          <h3 className="text-sm font-medium text-gray-500 mb-2">Ration - {percentRationAmt}</h3>
          <p className="text-2xl font-bold">₹{ration}</p>
          <div className="w-full bg-gray-200 rounded-full h-1 mt-2">
            <div className="bg-orange-600 h-1 rounded-full" style={{ width: percentRationAmt }}></div>
          </div>
        </div>
        <div className="min-w-fit w-40 border-2 border-purple-600 p-6 rounded-lg shadow-xl">
          <h3 className="text-sm font-medium text-gray-500 mb-2">Home Rent - {percentRentAmt}</h3>
          <p className="text-2xl font-bold">₹{rent}</p>
          <div className="w-full bg-gray-200 rounded-full h-1 mt-2">
            <div className="bg-purple-600 h-1 rounded-full" style={{ width: percentRentAmt }}></div>
          </div>
        </div>
        <div className="min-w-fit w-40 border-2 border-pink-600 p-6 rounded-lg shadow-xl">
          <h3 className="text-sm font-medium text-gray-500 mb-2">Essentials - {percentEssentialsAmt}</h3>
          <p className="text-2xl font-bold">₹{essentials}</p>
          <div className="w-full bg-gray-200 rounded-full h-1 mt-2">
            <div className="bg-pink-600 h-1 rounded-full" style={{ width: percentEssentialsAmt }}></div>
          </div>
        </div>
        <div className="min-w-fit w-40 border-2 border-red-600 p-6 rounded-lg shadow-xl">
          <h3 className="text-sm font-medium text-gray-500 mb-2">Other - {percentOtherAmt}</h3>
          <p className="text-2xl font-bold">₹{other}</p>
          <div className="w-full bg-gray-200 rounded-full h-1 mt-2">
            <div className="bg-red-600 h-1 rounded-full" style={{ width: percentOtherAmt }}></div>
          </div>
        </div>

      </div>

      {/* Filters */}
      <div className="p-4 border-1 rounded-lg border-gray-200 shadow-md mb-6">
        <div className="flex gap-4">
          <button className="py-2 rounded-lg">
            Filters
          </button>
          <input type="text" placeholder="Search" className="border border-gray-400 rounded-lg px-3 py-2" />
          <select className="border border-gray-400 rounded-lg px-3 py-2" onChange={(e) => setMonthFilter(e.target.value)}>
            <option value={"All"}>Month</option>
            <option value={0}>Jan</option>
            <option value={1}>Feb</option>
            <option value={2}>March</option>
            <option value={3}>April</option>
            <option value={4}>May</option>
            <option value={5}>June</option>
            <option value={6}>July</option>
            <option value={7}>Aug</option>
            <option value={8}>Sept</option>
            <option value={9}>Oct</option>
            <option value={10}>Nov</option>
            <option value={11}>Dec</option>
          </select>
          <select className="border border-gray-400 rounded-lg px-3 py-2" onChange={(e) => setFilter(e.target.value)}>
            <option value={"All"}>Source</option>
            <option value={"Bhai"}>Bhai</option>
            <option value={"Papa"}>Papa</option>
            <option value={"Renu"}>Renu</option>
            <option value={"Sister"}>Sister</option>
          </select>
        </div>
      </div>
      <div className="border-1 border-gray-200 rounded-lg shadow-md overflow-hidden">
        <table className="w-full">
          <thead className="border-b border-gray-200">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Sr. No.</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Income Source</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {entries.length != 0 ? entries.map((value, index) => (
              <tr key={index} className="hover:bg-gray-300/50">
                <td className="px-6 py-4 font-medium">{index + 1}</td>
                <td className="px-6 py-4">{new Date(value.date).toLocaleDateString("en-IN", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric"
                })}</td>
                <td className="px-6 py-4">₹{value.amount}</td>
                <td className="px-6 py-4">{value.incomeSource}</td>
                <td className="px-6 py-4 text-sm">
                  <button
                    className="text-blue-600 hover:text-blue-800 mr-3 cursor-pointer"
                    onClick={() => {
                      setPopup("View");
                      setEntry(value)

                    }}
                  >
                    View
                  </button>
                  <button
                    className="text-green-600 hover:text-green-800 mr-3 cursor-pointer"
                    onClick={() => {
                      setPopup("EditEntry");
                      setEntry(value)
                      setId(value._id);
                    }}
                  >
                    Edit
                  </button>
                  <button
                    className="text-red-600 hover:text-red-800 cursor-pointer"
                    onClick={() => {
                      setPopup("DeleteEntry");
                      setEntry(value)
                      setId(value._id);
                    }}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            )) : <tr className="hover:bg-gray-50">
              <td colSpan={6} className="px-6 py-4 text-center">No data found</td>
            </tr>}

            <tr className="hover:bg-gray-50">
              <td className="px-6 py-4 font-medium"></td>
              <td className="py-4 float-right font-medium">Total : </td>
              <td className="px-6 py-4 font-medium text-green-600">₹{totalAmount}</td>
              <td className="px-6 py-4"></td>
              <td className="px-6 py-4"></td>
              <td className="px-6 py-4 text-sm"></td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex justify-between items-center mt-6">
        <p className="text-gray-600">Showing 1-10 entries</p>
        <div className="flex space-x-2">
          <button className="px-3 py-1 border rounded hover:bg-gray-50">Previous</button>
          <button className="px-3 py-1 bg-blue-600 text-white rounded">1</button>
          <button className="px-3 py-1 border rounded hover:bg-gray-50">Next</button>
        </div>
      </div>
    </div>
  );
};

export default Budget;