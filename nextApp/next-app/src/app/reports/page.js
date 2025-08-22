'use client';

const Reports = () => {
  const kpis = [
    { title: 'Total Trips', value: '15,847', change: '+12%' },
    { title: 'Active Drivers', value: '1,234', change: '+5%' },
    { title: 'Total Revenue', value: '₹2,45,670', change: '+18%' },
    { title: 'Avg. Rating', value: '4.8', change: '+0.2' },
  ];

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Reports & Analytics</h1>
        <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
          Download Report
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        {kpis.map((kpi, index) => (
          <div key={index} className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-sm font-medium text-gray-500 mb-2">{kpi.title}</h3>
            <div className="flex items-center justify-between">
              <span className="text-2xl font-bold text-gray-900">{kpi.value}</span>
              <span className="text-sm font-medium text-green-600">{kpi.change}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow mb-6">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <select className="border rounded-lg px-3 py-2">
            <option>Last 7 days</option>
            <option>Last 30 days</option>
            <option>Last 3 months</option>
            <option>Custom Range</option>
          </select>
          <select className="border rounded-lg px-3 py-2">
            <option>All Regions</option>
            <option>North</option>
            <option>South</option>
            <option>East</option>
            <option>West</option>
          </select>
          <select className="border rounded-lg px-3 py-2">
            <option>All Status</option>
            <option>Active</option>
            <option>Completed</option>
            <option>Cancelled</option>
          </select>
          <input type="text" placeholder="Search..." className="border rounded-lg px-3 py-2" />
          <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
            Apply Filters
          </button>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">Rides Trend</h3>
          <div className="h-64 bg-gray-50 rounded flex items-center justify-center">
            <span className="text-gray-500">Trendline Chart Placeholder</span>
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">Revenue Over Time</h3>
          <div className="h-64 bg-gray-50 rounded flex items-center justify-center">
            <span className="text-gray-500">Revenue Chart Placeholder</span>
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-semibold mb-4">User Activity by Type</h3>
        <div className="h-64 bg-gray-50 rounded flex items-center justify-center">
          <span className="text-gray-500">User Activity Chart Placeholder</span>
        </div>
      </div>

      {/* Detailed Table */}
      <div className="bg-white rounded-lg shadow mt-6">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold">Detailed Report Data</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Rides</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Revenue</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Active Drivers</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Region</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              <tr className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-gray-900">2024-01-15</td>
                <td className="px-6 py-4 whitespace-nowrap text-gray-900">847</td>
                <td className="px-6 py-4 whitespace-nowrap text-gray-900">₹45,230</td>
                <td className="px-6 py-4 whitespace-nowrap text-gray-900">234</td>
                <td className="px-6 py-4 whitespace-nowrap text-gray-900">All</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Reports;