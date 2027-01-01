export const CATEGORIES = [
  { key: 'Bike', color: '#ca8a04' },
  { key: 'Ration', color: '#ea580c' },
  { key: 'Home Rent', color: '#9333ea' },
  { key: 'Home Essentials', label: 'Essentials', color: '#db2777' },
  { key: 'Academic', color: '#2563eb' },
  { key: 'Hostel', color: '#0d9488' },
  { key: 'Laptop', color: '#4f46e5' },
  { key: 'Electricity Bill', color: '#059669' },
  { key: 'Recharge', color: '#0284c7' },
  { key: 'Other', color: '#dc2626' },
];

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const PAGE_SIZE = 10;

export const COLLEGE_SESSIONS = [
  { label: '1st Year', startYear: 2024, endYear: 2025 },
  { label: '2nd Year', startYear: 2025, endYear: 2026 },
  { label: '3rd Year', startYear: 2026, endYear: 2027 },
  { label: 'Last Year', startYear: 2027, endYear: 2028 },
];

export const getSessionRange = (label) => {
  const session = COLLEGE_SESSIONS.find(s => s.label === label);
  if (!session) return null;
  return {
    start: new Date(session.startYear, 5, 1),
    end: new Date(session.endYear, 4, 32),
  };
};
